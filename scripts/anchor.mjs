// Anchor the archive fingerprint on Solana devnet as a memo transaction.
//
// A throwaway keypair is generated in memory, funded from the devnet faucet,
// and used once. The secret key is never written to disk or printed. Devnet
// SOL has no value; the goal is a public, timestamped record of the hash
// that nobody can quietly edit later.
//
// Usage: npm run anchor
// Prints the signature and explorer URL. Paste them into src/archive.js
// (capsule.signature / capsule.explorerUrl / capsule.anchoredAt), rebuild,
// and redeploy. The page then verifies the memo against its own hash.

import { createHash } from "node:crypto";
import { Connection, Keypair, Transaction, TransactionInstruction, PublicKey, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { canonicalArchive } from "../src/archive.js";

const MEMO_PROGRAM = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const RPC = "https://api.devnet.solana.com";

const hash = createHash("sha256").update(canonicalArchive()).digest("hex");
const memo = `checked-in-2026 sha256:${hash}`;
console.log("Archive SHA-256:", hash);
console.log("Memo:", memo);

const connection = new Connection(RPC, "confirmed");
// KEY_FILE (a JSON array of secret-key bytes, kept outside the repo) lets a
// wallet funded through the web faucet be reused. Without it, a throwaway
// keypair is generated in memory only.
let payer;
if (process.env.KEY_FILE) {
  const { readFileSync } = await import("node:fs");
  payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(readFileSync(process.env.KEY_FILE, "utf8"))));
} else {
  payer = Keypair.generate();
}
console.log("Throwaway payer:", payer.publicKey.toBase58());

let funded = (await connection.getBalance(payer.publicKey)) > 0;
if (funded) console.log("Wallet already funded on devnet.");
for (const amount of funded ? [] : [0.05, 0.02, 0.01]) {
  try {
    const sig = await connection.requestAirdrop(payer.publicKey, amount * LAMPORTS_PER_SOL);
    await connection.confirmTransaction(sig, "confirmed");
    funded = true;
    console.log(`Airdrop of ${amount} devnet SOL confirmed:`, sig);
    break;
  } catch (err) {
    console.log(`Airdrop of ${amount} failed:`, err.message?.slice(0, 160));
  }
}

// The public RPC faucet closed in late 2026 (HTTP 410). Solana's own
// cookbook lists 0tx.io/drip as an agent faucet for headless environments,
// so fall back to it: only the public address is sent.
if (!funded) {
  try {
    const res = await fetch("https://0tx.io/drip/v1/sol", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ devnet_address: payer.publicKey.toBase58() }),
      signal: AbortSignal.timeout(15000),
    });
    console.log("Agent faucet response:", res.status, (await res.text()).slice(0, 200));
    for (let i = 0; i < 30 && !funded; i++) {
      const balance = await connection.getBalance(payer.publicKey);
      if (balance > 0) {
        funded = true;
        console.log("Balance after drip:", balance / LAMPORTS_PER_SOL, "devnet SOL");
      } else {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  } catch (err) {
    console.log("Agent faucet failed:", err.message?.slice(0, 160));
  }
}
if (!funded) {
  console.error("No faucet funded the throwaway wallet. Retry later; nothing was anchored.");
  process.exit(1);
}

const tx = new Transaction().add(
  new TransactionInstruction({
    keys: [{ pubkey: payer.publicKey, isSigner: true, isWritable: true }],
    programId: MEMO_PROGRAM,
    data: Buffer.from(memo, "utf8"),
  }),
);
const signature = await connection.sendTransaction(tx, [payer]);
await connection.confirmTransaction(signature, "confirmed");

console.log("Anchored. Signature:", signature);
console.log("Explorer:", `https://explorer.solana.com/tx/${signature}?cluster=devnet`);
console.log("Anchored at (UTC):", new Date().toISOString().slice(0, 10));
