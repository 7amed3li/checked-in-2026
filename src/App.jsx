import { useEffect, useMemo, useState } from "react";
import {
  person,
  greetings,
  entries,
  stats,
  categories,
  capsule,
  filterEntries,
  canonicalArchive,
} from "./archive.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function useLiveData() {
  const [live, setLive] = useState({ github: null, devto: null, status: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [gh, dev] = await Promise.allSettled([
        fetch("https://api.github.com/users/7amed3li").then((r) => (r.ok ? r.json() : Promise.reject())),
        fetch("https://dev.to/api/articles?username=7amed3li&per_page=30").then((r) =>
          r.ok ? r.json() : Promise.reject(),
        ),
      ]);
      if (cancelled) return;
      setLive({
        github: gh.status === "fulfilled" ? gh.value : null,
        devto: dev.status === "fulfilled" ? dev.value : null,
        status: gh.status === "fulfilled" || dev.status === "fulfilled" ? "live" : "offline",
      });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return live;
}

export default function App() {
  const [lang, setLang] = useState("en");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [throughMonth, setThroughMonth] = useState(12);
  const [hash, setHash] = useState("");
  const [copied, setCopied] = useState(false);
  const [verify, setVerify] = useState({ state: "idle", detail: "" });
  const live = useLiveData();

  const visible = useMemo(
    () => filterEntries(entries, { category, query, throughMonth }),
    [category, query, throughMonth],
  );

  useEffect(() => {
    sha256Hex(canonicalArchive()).then(setHash);
  }, []);

  const devPosts2026 = useMemo(() => {
    if (!Array.isArray(live.devto)) return null;
    return live.devto.filter((a) => (a.published_timestamp || "").startsWith("2026"));
  }, [live.devto]);

  function downloadArchive() {
    const blob = new Blob([canonicalArchive()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "hamed-2026-archive.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copyHash() {
    try {
      await navigator.clipboard.writeText(hash);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  // Read the anchored memo back from Solana devnet and compare it with the
  // hash of the archive this page is showing. No wallet, no SDK: one
  // JSON-RPC call, so anyone can repeat the check.
  async function verifyOnChain() {
    if (!capsule.signature) return;
    setVerify({ state: "checking", detail: "Asking Solana devnet for the transaction..." });
    try {
      const res = await fetch("https://api.devnet.solana.com", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "getTransaction",
          params: [capsule.signature, { encoding: "jsonParsed", maxSupportedTransactionVersion: 0 }],
        }),
      });
      const json = await res.json();
      const instructions = json?.result?.transaction?.message?.instructions || [];
      const memo = instructions
        .map((ix) => ix.parsed)
        .find((parsed) => typeof parsed === "string" && parsed.includes("checked-in-2026"));
      if (!memo) {
        setVerify({ state: "failed", detail: "Transaction found, but no archive memo inside it." });
      } else if (hash && memo.includes(hash)) {
        setVerify({
          state: "verified",
          detail: "Verified. The memo on Solana devnet matches the SHA-256 of the archive on this page, byte for byte.",
        });
      } else {
        setVerify({
          state: "failed",
          detail: "The on-chain memo does not match this page's archive hash. The archive changed after anchoring.",
        });
      }
    } catch {
      setVerify({ state: "failed", detail: "Could not reach Solana devnet. Try again in a moment." });
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <p className="kicker">Hamed Mohamed · 2026 archive</p>
        <h1>2026, checked in.</h1>
        <div className="lang-switch" role="group" aria-label="Greeting language">
          {Object.entries(greetings).map(([code, g]) => (
            <button
              key={code}
              className={lang === code ? "chip active" : "chip"}
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
            >
              {g.label}
            </button>
          ))}
        </div>
        <p className="lede" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
          {greetings[lang].line}
        </p>
        <p className="hero-links">
          <a href={person.portfolio}>Portfolio</a>
          <a href={person.github}>GitHub</a>
          <a href={person.devto}>DEV</a>
          <span className="hero-place">
            {person.from} to {person.based}
          </span>
        </p>
      </header>

      <section className="stats" aria-label="2026 in numbers">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <span className="stat-value">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      <section className="controls" aria-label="Explore the archive">
        <div className="control-row">
          {categories.map((c) => (
            <button
              key={c.id}
              className={category === c.id ? "chip active" : "chip"}
              onClick={() => setCategory(c.id)}
              aria-pressed={category === c.id}
            >
              {c.label}
            </button>
          ))}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the year, try latency or languages"
            aria-label="Search archive entries"
          />
        </div>
        <label className="scrubber">
          <span>
            Replay the year through <strong>{MONTHS[throughMonth - 1]} 2026</strong>
          </span>
          <input
            type="range"
            min="1"
            max="12"
            step="1"
            value={throughMonth}
            onChange={(e) => setThroughMonth(Number(e.target.value))}
            aria-label="Show entries up to this month"
          />
          <span className="scrubber-scale" aria-hidden="true">
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </span>
        </label>
        <p className="count" role="status">
          {visible.length} of {entries.length} entries
          {throughMonth < 12 ? ` visible by ${MONTHS[throughMonth - 1]}` : ""}
        </p>
      </section>

      <main className="timeline">
        {visible.map((entry) => (
          <article className="entry" key={entry.id}>
            <div className="entry-meta">
              <span className="entry-date">{entry.dateLabel}</span>
              <span className={`entry-cat cat-${entry.category}`}>
                {categories.find((c) => c.id === entry.category)?.label}
              </span>
            </div>
            <h2>{entry.title}</h2>
            <p>{entry.body}</p>
            <p className="proof">{entry.proof}</p>
            {entry.link && (
              <p>
                <a href={entry.link}>{entry.linkLabel}</a>
              </p>
            )}
          </article>
        ))}
        {visible.length === 0 && (
          <p className="empty">Nothing in the archive matches that. The year was busy, but not that busy.</p>
        )}
      </main>

      <section className="live" aria-label="Live counters">
        <h2>The archive keeps counting</h2>
        <p className="live-note">
          These two panels read the public GitHub and DEV APIs in your browser, so the archive does
          not freeze on the day it was published.
          {live.status === "offline" && " The APIs are unreachable right now, so the panels stay empty rather than invent numbers."}
        </p>
        <div className="live-grid">
          <div className="live-card">
            <h3>GitHub</h3>
            {live.github ? (
              <>
                <p className="live-big">{live.github.public_repos} public repositories</p>
                <p>
                  @{live.github.login} · {live.github.followers} followers
                </p>
                <a href={live.github.html_url}>Open the profile</a>
              </>
            ) : (
              <p>{live.status === "loading" ? "Loading..." : "Unavailable right now."}</p>
            )}
          </div>
          <div className="live-card">
            <h3>DEV</h3>
            {devPosts2026 ? (
              <>
                <p className="live-big">{devPosts2026.length} posts in 2026</p>
                <ul className="post-list">
                  {devPosts2026.slice(0, 4).map((a) => (
                    <li key={a.id}>
                      <a href={a.url}>{a.title}</a>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p>{live.status === "loading" ? "Loading..." : "Unavailable right now."}</p>
            )}
          </div>
        </div>
      </section>

      <section className="capsule" aria-label="Time capsule seal">
        <h2>Sealed, so future me cannot round it up</h2>
        <p>
          The whole archive above is one JSON document. Its SHA-256 fingerprint is computed in your
          browser from the exact data on this page. Change one number and the fingerprint changes.
        </p>
        <p className="hash" title={hash}>
          {hash || "Computing..."}
        </p>
        <div className="capsule-actions">
          <button className="chip" onClick={copyHash} disabled={!hash}>
            {copied ? "Copied" : "Copy fingerprint"}
          </button>
          <button className="chip" onClick={downloadArchive}>
            Download archive JSON
          </button>
          {capsule.signature && (
            <>
              <button className="chip" onClick={verifyOnChain} disabled={verify.state === "checking"}>
                {verify.state === "checking" ? "Verifying..." : "Verify on Solana devnet"}
              </button>
              <a className="chip link-chip" href={capsule.explorerUrl}>
                View the transaction
              </a>
            </>
          )}
        </div>
        {capsule.signature ? (
          <p className="capsule-note">
            Anchored on {capsule.network}
            {capsule.anchoredAt ? ` on ${capsule.anchoredAt}` : ""} as a memo transaction. Devnet
            SOL has no value; the point is a public timestamp nobody can quietly edit, including me.
          </p>
        ) : (
          <p className="capsule-note">
            Sealed locally for now. The repo includes an anchor script that stamps this fingerprint
            on Solana devnet, but the public devnet faucet was closed on publish day, so the
            on-chain step is ready and waiting rather than claimed.
          </p>
        )}
        {verify.detail && (
          <p className={`verify verify-${verify.state}`} role="status">
            {verify.detail}
          </p>
        )}
      </section>

      <footer>
        <p>
          Built for the DEV New Year Challenge, Build Your 2026 Archive prompt. Every number on this
          page is exact and documented. The unfinished parts are in the archive too, on purpose.
        </p>
      </footer>
    </div>
  );
}
