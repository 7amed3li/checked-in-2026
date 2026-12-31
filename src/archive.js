// Every fact in this file is a real, documented fact about Hamed Mohamed's
// 2026. Numbers are kept exact on purpose: an archive that rounds its own
// history up is just marketing.

export const person = {
  name: "Hamed Mohamed",
  handle: "7amed3li",
  role: "Full-stack engineer, Node.js and React",
  from: "Minya, Egypt",
  based: "Istanbul, Türkiye",
  portfolio: "https://www.hamedmohamed.dev",
  github: "https://github.com/7amed3li",
  devto: "https://dev.to/7amed3li",
};

export const greetings = {
  en: {
    label: "English",
    line: "An Egyptian engineer in Istanbul. In 2026 I graduated, shipped systems real people used, and started again in a new city.",
  },
  tr: {
    label: "Türkçe",
    line: "İstanbul'da yaşayan Mısırlı bir mühendis. 2026'da mezun oldum, gerçek insanların kullandığı sistemler yayınladım ve yeni bir şehirde yeniden başladım.",
  },
  ar: {
    label: "العربية",
    line: "مهندس مصري عايش في إسطنبول. في 2026 اتخرجت، وسلّمت أنظمة ناس حقيقية استخدمتها، وبدأت من جديد في مدينة جديدة.",
  },
};

// month: 1-12 when the moment has a known month, null when it spans the year.
export const entries = [
  {
    id: "qr-attendance",
    month: 6,
    dateLabel: "Through June 2026",
    category: "shipped",
    title: "A QR attendance system 1,713 people actually used",
    body: "As the primary developer in a three-engineer team at Tokat Gaziosmanpaşa University's AI and Digital Transformation unit, I built the QR attendance system that reached 1,713 active users. The unglamorous work mattered most: response latency went from 94.91ms to 1.53ms, 25,019 records were migrated, 313 tests guarded the codebase, and 18 security findings were fixed before they became incidents.",
    proof: "1,713 active users · 94.91ms to 1.53ms · 313 tests",
  },
  {
    id: "graduation",
    month: 6,
    dateLabel: "26 June 2026",
    category: "learned",
    title: "Graduated in Computer Engineering",
    body: "I finished my Bachelor's degree in Computer Engineering at Tokat Gaziosmanpaşa University on 26 June 2026, with a GPA of 85.42 out of 100. I have been repairing computers since I was 12. The degree took five years in a country that was not mine, in a language that was not mine either. Both facts are part of the archive, not footnotes to it.",
    proof: "BSc Computer Engineering · 85.42/100",
  },
  {
    id: "nodesecure",
    month: null,
    dateLabel: "Across 2026",
    category: "open-source",
    title: "16 merged pull requests to NodeSecure",
    body: "I contributed to NodeSecure, the open-source Node.js security tooling, and landed 16 merged pull requests: 9 in js-x-ray, 5 in the scanner, and 2 in the CLI. Open source taught me the review standard I now apply to my own work. A maintainer merging your code is a different kind of test than your own test suite passing.",
    proof: "16 merged PRs · 9 js-x-ray · 5 scanner · 2 cli",
  },
  {
    id: "autonodus",
    month: null,
    dateLabel: "Across 2026",
    category: "open-source",
    title: "Published autonodus, then argued with my own design",
    body: "autonodus is my npm package for AI resilience middleware in Node.js, now at version 2.0.1. The honest part of this entry: after measuring it, I found the deterministic rules beat the model on most faults, so I made the AI opt-in instead of the headline. Shipping the package was easy. Publishing the measurement that demoted my own feature was the actual work.",
    proof: "npm autonodus 2.0.1 · rules first, AI opt-in",
  },
  {
    id: "client-sites",
    month: null,
    dateLabel: "Across 2026",
    category: "client-work",
    title: "Multilingual client sites, prices bound to the database",
    body: "Freelance work has run alongside everything else since 28 April 2025. In Istanbul that meant production sites for real businesses, including a restaurant site in 11 languages and a medical tourism platform in 5 languages covering 33 contracted healthcare facilities in Türkiye. One rule survived every project: prices render from the live database, never hard-coded, in every language at once.",
    proof: "11 languages · 5 languages · 33 contracted healthcare facilities in Türkiye",
  },
  {
    id: "handover-guard",
    month: 12,
    dateLabel: "December 2026",
    category: "shipped",
    title: "Handover Guard: audit the site before you hand it over",
    body: "For the DEV OpenClaw Challenge I built Handover Guard, a plugin and skill that audits multilingual client websites before handover and diffs every run against the previous one, so regressions cannot hide between checks. It came straight from client work: the bug you ship is usually the one nobody re-checked after the last fix.",
    proof: "OpenClaw plugin + skill · run-to-run diffs",
    link: "https://github.com/7amed3li/handover-guard",
    linkLabel: "Code on GitHub",
  },
  {
    id: "pricetruth",
    month: 12,
    dateLabel: "December 2026",
    category: "shipped",
    title: "PriceTruth: zero errors, two languages lying",
    body: "For the Sentry Agent Tracing Challenge I traced a price-checking agent and found the failure mode I now check for everywhere: the agent reported zero errors while two language versions showed stale prices. The traces showed exactly where stale truth entered. A green dashboard is not evidence. It is a claim that still needs checking.",
    proof: "Sentry traces · stale-truth detection",
    link: "https://github.com/7amed3li/pricetruth-sentry-agent",
    linkLabel: "Code on GitHub",
  },
  {
    id: "writing",
    month: 12,
    dateLabel: "December 2026",
    category: "learned",
    title: "Started writing in public, in my third language",
    body: "Arabic is my native language, Turkish is my working language, and English is the one I am still building. In December 2026 I started publishing on DEV anyway, including the autonodus measurement and a piece on why mitigation can hurt: 6 of 12 faults were best handled by doing nothing. Writing in public is how I check whether I actually understand what I built.",
    proof: "DEV @7amed3li · writing since December 2026",
    link: "https://dev.to/7amed3li",
    linkLabel: "Posts on DEV",
  },
  {
    id: "istanbul",
    month: null,
    dateLabel: "Across 2026",
    category: "learned",
    title: "A new city, and the job search that comes with it",
    body: "2026 moved me from Tokat to Istanbul and from student to graduate. The archive would be dishonest without this entry: I ended the year still looking for my first proper engineering role, applying to junior and fresh-graduate positions in Turkish and Arabic speaking teams. The work above is real. So is the gap it has not closed yet. Both go in the capsule.",
    proof: "Tokat to Istanbul · first role still open",
  },
];

export const stats = [
  { value: "1,713", label: "active users on the QR attendance system" },
  { value: "1.53ms", label: "response latency, down from 94.91ms" },
  { value: "16", label: "merged pull requests to NodeSecure" },
  { value: "313", label: "tests guarding the university system" },
  { value: "11", label: "languages on one production client site" },
  { value: "85.42", label: "graduation GPA out of 100" },
];

export const categories = [
  { id: "all", label: "Everything" },
  { id: "shipped", label: "Shipped" },
  { id: "open-source", label: "Open source" },
  { id: "client-work", label: "Client work" },
  { id: "learned", label: "Learned" },
];

// Filled in by scripts/anchor.mjs after the archive hash is anchored on
// Solana devnet. Empty signature means the capsule is sealed locally only.
export const capsule = {
  network: "Solana devnet",
  signature: "",
  explorerUrl: "",
  anchoredAt: "",
};

export function filterEntries(list, { category = "all", query = "", throughMonth = 12 } = {}) {
  const q = query.trim().toLowerCase();
  return list.filter((entry) => {
    if (category !== "all" && entry.category !== category) return false;
    if (entry.month !== null && entry.month > throughMonth) return false;
    if (!q) return true;
    const haystack = `${entry.title} ${entry.body} ${entry.proof} ${entry.dateLabel}`.toLowerCase();
    return haystack.includes(q);
  });
}

export function canonicalArchive() {
  return JSON.stringify({ person, entries, stats }, null, 2);
}
