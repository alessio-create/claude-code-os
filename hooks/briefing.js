// SessionStart (startup): what happened since the last session started, from disk.
// Journal headings (written by memory-distill), an optional changelog, git state of the folder,
// last 7 days of spend (from session-cost.js). Adds context only. Self-check: --test
//   CLAUDE_MEMORY_DIR      optional fallback memory folder (default: the project's own, next to the transcript)
//   BRIEFING_CHANGELOG     optional markdown log with headings like "## [2026-11-29 16:43] update | Page title"
const fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process");
const HOME = os.homedir();
const STAMP = path.join(HOME, ".claude", "worklogs", "last-briefing.txt");
const GLOBAL_MEM = process.env.CLAUDE_MEMORY_DIR || "";
const CHANGELOG = process.env.BRIEFING_CHANGELOG || "";
const CSV = path.join(HOME, ".claude", "usage", "sessions.csv");

const read = (f) => { try { return f ? fs.readFileSync(f, "utf8") : ""; } catch { return ""; } };
const pad = (n) => String(n).padStart(2, "0");
const localStamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

// "## 2026-11-29 · Title" -> entries on/after the day of `since`
function journalSince(text, since) {
  const day = since.slice(0, 10);
  const all = [...text.matchAll(/^## (\d{4}-\d{2}-\d{2}) [·—-] (.+)$/gm)].map((m) => ({ d: m[1], t: m[2].trim() }));
  const fresh = all.filter((e) => e.d >= day);
  return (fresh.length ? fresh : all.slice(-3)).slice(-8).map((e) => `${e.d.slice(5)} ${e.t.slice(0, 110)}`);
}

// "## [2026-11-29 16:43] update | Page" -> entries after `since` (local time)
function changelogSince(text, since) {
  return [...text.matchAll(/^## \[(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\] (\w+) \| (.+)$/gm)]
    .filter((m) => m[1] > since).map((m) => `${m[1].slice(5)} ${m[2]}: ${m[3].trim().slice(0, 80)}`);
}

function spend7() {
  const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 16);
  const rows = read(CSV).trim().split("\n").slice(1).map((r) => r.split(",")).filter((r) => r[0] >= since);
  if (!rows.length) return null;
  return `${rows.length} sessions, $${rows.reduce((s, r) => s + +r[10], 0).toFixed(0)} API-equivalent (details: node ~/.claude/hooks/session-cost.js --report)`;
}

function git(cwd) {
  try {
    const run = (a) => execFileSync("git", ["-C", cwd, ...a], { encoding: "utf8", timeout: 3000, stdio: ["ignore", "pipe", "ignore"] }).trim();
    const branch = run(["branch", "--show-current"]);
    if (!branch) return null;
    const changed = run(["status", "--short"]).split("\n").filter(Boolean).length;
    return `${path.basename(cwd)} on ${branch}, ${changed} uncommitted file(s)`;
  } catch { return null; }
}

function briefing(input, now = new Date()) {
  const since = read(STAMP).trim() || localStamp(new Date(now - 864e5));
  const memDir = input.transcript_path ? path.join(path.dirname(input.transcript_path), "memory") : GLOBAL_MEM;
  const journal = journalSince(read(memDir && path.join(memDir, "journal.md")) || read(GLOBAL_MEM && path.join(GLOBAL_MEM, "journal.md")), since);
  const vault = changelogSince(read(CHANGELOG), since);
  const parts = [`Briefing (changes since the last session started, ${since}):`];
  if (journal.length) parts.push("Journal (other sessions):\n" + journal.map((l) => "- " + l).join("\n"));
  if (vault.length) parts.push(`Changelog (${vault.length}):\n` + vault.slice(-10).map((l) => "- " + l).join("\n") + (vault.length > 10 ? `\n- ... ${vault.length - 10} more in the changelog` : ""));
  const g = input.cwd && git(input.cwd); if (g) parts.push("Git: " + g);
  const s = spend7(); if (s) parts.push("Last 7 days: " + s);
  return parts.length > 1 ? parts.join("\n\n") : null;
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const j = "## 2026-11-27 · old\n## 2026-11-28 · Sidebar redesign\n## 2026-11-29 · Board merged\n";
  assert.deepEqual(journalSince(j, "2026-11-28 10:00"), ["11-28 Sidebar redesign", "11-29 Board merged"]);
  assert.equal(journalSince(j, "2026-12-01 00:00").length, 3); // nothing new: last 3 as context
  const v = "## [2026-11-29 16:43] update | Tech Stack\n## [2026-11-29 18:25] update | Pricing page\n";
  assert.deepEqual(changelogSince(v, "2026-11-29 17:00"), ["11-29 18:25 update: Pricing page"]);
  console.log("ok");
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    try {
      const input = JSON.parse(raw);
      const text = briefing(input);
      fs.mkdirSync(path.dirname(STAMP), { recursive: true });
      fs.writeFileSync(STAMP, localStamp(new Date()));
      if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: text } }));
    } catch {}
  });
}
