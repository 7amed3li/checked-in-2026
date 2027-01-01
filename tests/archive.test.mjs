import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { entries, stats, categories, filterEntries, canonicalArchive } from "../src/archive.js";

test("every entry has the fields the page renders", () => {
  for (const entry of entries) {
    assert.ok(entry.id && entry.title && entry.body && entry.proof && entry.dateLabel, entry.id);
    assert.ok(categories.some((c) => c.id === entry.category), entry.id);
    assert.ok(entry.month === null || (entry.month >= 1 && entry.month <= 12), entry.id);
  }
  const ids = entries.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "entry ids must be unique");
});

test("numbers stay exact, never rounded up", () => {
  const text = canonicalArchive();
  assert.ok(text.includes("1,713 active users"));
  assert.ok(!/2,?000\+?\s*(active\s*)?users/i.test(text), "the inflated user figure must never appear");
  assert.ok(text.includes("33 contracted healthcare facilities in Türkiye"));
  assert.ok(text.includes("94.91ms") && text.includes("1.53ms"));
  assert.equal(stats.length, 6);
});

test("no em-dashes anywhere in the archive copy", () => {
  assert.ok(!canonicalArchive().includes("—"));
});

test("category filter narrows to that category only", () => {
  const openSource = filterEntries(entries, { category: "open-source" });
  assert.ok(openSource.length >= 2);
  assert.ok(openSource.every((e) => e.category === "open-source"));
});

test("month scrubber hides later dated entries but keeps year-long ones", () => {
  const byJune = filterEntries(entries, { throughMonth: 6 });
  assert.ok(byJune.some((e) => e.id === "graduation"));
  assert.ok(!byJune.some((e) => e.id === "handover-guard"));
  assert.ok(byJune.some((e) => e.id === "nodesecure"), "year-long entries stay visible");
});

test("search matches body text case-insensitively", () => {
  const hits = filterEntries(entries, { query: "LATENCY" });
  assert.deepEqual(hits.map((e) => e.id), ["qr-attendance"]);
  assert.equal(filterEntries(entries, { query: "no such thing in 2026" }).length, 0);
});

test("canonical archive hash is stable", () => {
  const a = createHash("sha256").update(canonicalArchive()).digest("hex");
  const b = createHash("sha256").update(canonicalArchive()).digest("hex");
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});

import { LANGS, UI, ENTRIES } from "../src/i18n-data.js";

test("page content exists in English, Turkish and Arabic", () => {
  assert.deepEqual(LANGS.map((l) => l.code), ["en", "tr", "ar"]);
  assert.equal(LANGS.find((l) => l.code === "ar").dir, "rtl");
  assert.equal(ENTRIES.length, 9);
  for (const lang of ["en", "tr", "ar"]) {
    assert.ok(UI[lang].h1 && UI[lang].stamp, lang);
    for (const entry of ENTRIES) {
      assert.ok(entry[lang].title && entry[lang].body && entry[lang].proof, `${entry.id} ${lang}`);
    }
  }
});

test("translated copy keeps exact figures and no em-dashes", () => {
  const all = JSON.stringify({ UI, ENTRIES });
  assert.ok(all.includes("1,713"));
  assert.ok(all.includes("33 contracted healthcare facilities in Türkiye"));
  assert.ok(all.includes("94.91") && all.includes("1.53"));
  assert.ok(!all.includes("—"));
  assert.ok(!/2,?000\+?\s*(active\s*)?users/i.test(all));
});

test("passport journey and pass generator copy exists in all languages", () => {
  for (const lang of ["en", "tr", "ar"]) {
    const u = UI[lang];
    assert.ok(u.journeyCta && u.passport && u.secPassTitle && u.generate, lang);
    assert.equal(u.goals.length, 5, lang);
    assert.equal(typeof u.stampsOf, "function", lang);
    assert.ok(!JSON.stringify(u.goals).includes("—"), lang);
  }
});
