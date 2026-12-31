# 2026, checked in

Hamed Mohamed's interactive archive of 2026, built for the
[DEV New Year Challenge: Build Your 2026 Archive](https://dev.to/challenges/new-year-2026-12-30).

Live: https://7amed3li.github.io/checked-in-2026/

## What is in the archive

Nine entries, every number exact and documented: a QR attendance system with
1,713 active users at Tokat Gaziosmanpaşa University, graduation on 26 June
2026, 16 merged pull requests to NodeSecure, the autonodus npm package,
multilingual client sites (11 languages on one, 33 contracted healthcare
facilities in Türkiye on another), two December DEV challenge builds, writing
in public in a third language, and the unfinished job search, included on
purpose.

## Features

- Filter by category, search the full text, or scrub a month slider to replay
  the year as it stood at that point.
- The whole page in English, Turkish, and Arabic from one language button,
  the three languages the year was actually lived in. Arabic is RTL.
- Live GitHub and DEV panels read from the public APIs in the browser, with
  an honest empty state instead of invented numbers when an API is down.
- A time capsule seal: the archive is one JSON document, its SHA-256
  fingerprint is computed in the browser, and the JSON can be downloaded.
  `scripts/anchor.mjs` anchors that fingerprint on Solana devnet as a memo
  transaction, and the page can verify the memo against its own hash with a
  single JSON-RPC call. Devnet SOL has no value; the point is a public
  timestamp that cannot be quietly edited later.

## Run it

```bash
npm install
npm test
npm run dev
npm run build
```

## Anchor the fingerprint (optional)

```bash
npm run anchor
```

The script generates a throwaway keypair in memory, funds it from a devnet
faucet, and sends the memo. The secret key is never written to disk. Paste
the printed signature into `capsule` in `src/archive.js`, rebuild, redeploy,
and the verify button appears on the page.

Note from publish day, 31 December 2026: the public devnet RPC faucet is
closed (HTTP 410), so funding goes through a web or agent faucet instead.
The script tries the RPC airdrop first, then the agent faucet listed in
Solana's own cookbook.

## Stack

React and Vite, flat solid colors, no tracking, no backend. Tests use the
Node.js built-in test runner and guard the exact figures, so a future edit
cannot round the year up.
