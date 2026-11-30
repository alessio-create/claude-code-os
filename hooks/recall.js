// UserPromptSubmit: finds the memory files that match the prompt (via the MEMORY.md index lines)
// and gives Claude their FULL text, once per session. Adds context only. Self-check: --test
// Memory folder: the project's own (next to the transcript), else CLAUDE_MEMORY_DIR if you set it.
const fs = require("fs"), path = require("path"), os = require("os");
const GLOBAL_MEM = process.env.CLAUDE_MEMORY_DIR || "";
const SEEN_DIR = path.join(os.homedir(), ".claude", "worklogs"); // <session>.recall, reset by worklog.js after compaction
const TOP = 3, MAX_CHARS = 2000;

const STOP = new Set(("this that with what have from which would could should about there their make want like need just then them " +
  "also into more some only even does were been will your when where while other these those than very much come cosa come della " +
  "delle dello sono fare questo questa questi anche perché perche dove quando quanto ancora tutto tutti solo dopo prima nostro vostro " +
  "fatto essere avere possiamo puoi posso facciamo voglio vorrei grazie thanks okay please").split(" "));

const words = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  .split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP.has(w)).map((w) => w.replace(/[aeiou]+$/, "").slice(0, 5)); // crude stem, good enough for English and Italian: agent~agents, prezzi~prezzo, guide~guida

function parseIndex(text) {
  const out = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^- \[(.+?)\]\((.+?\.md)\)\s*[—-]?\s*(.*)$/);
    if (m) {
      const name = words(`${m[1]} ${m[2].replace(/[-.]/g, " ")}`);
      out.push({ file: m[2], name: new Set(name), words: new Set([...name, ...words(m[3])]) });
    }
  }
  return out;
}

// idf-weighted overlap: a rare word (in few entries) counts a lot, a common one little.
// MIN_SCORE ~ one word found in <= 1 in 30 entries, or two mid-common words.
function rank(prompt, entries, MIN_SCORE = Math.log(30)) {
  const q = [...new Set(words(prompt))];
  const df = Object.fromEntries(q.map((w) => [w, entries.filter((e) => e.words.has(w)).length]));
  const n = Math.max(entries.length, 30);
  // Names written with a capital mid-sentence (a client, a product) weigh 1.5x
  const proper = new Set(words(prompt.replace(/(^|[.!?]\s+)\S+/g, " ").match(/\b[A-Z][a-zà-ù]{3,}\b/g)?.join(" ") || ""));
  const w8 = (e, w) => Math.log(n / df[w]) * (e.name.has(w) ? 2 : 1) * (proper.has(w) ? 1.5 : 1); // title/filename hit counts double
  const ranked = entries.map((e) => ({ file: e.file, score: q.filter((w) => e.words.has(w)).reduce((s, w) => s + w8(e, w), 0) }))
    .filter((e) => e.score >= MIN_SCORE).sort((a, b) => b.score - a.score);
  return ranked.filter((e) => e.score >= ranked[0].score / 2); // drop the weak tail
}

function body(file) {
  const t = fs.readFileSync(file, "utf8").replace(/^---[\s\S]*?\n---\s*/, "").trim();
  return t.length > MAX_CHARS ? t.slice(0, MAX_CHARS) + "\n[... cut, Read the file for the rest]" : t;
}

function recall(input) {
  const prompt = String(input.prompt || "");
  if (prompt.length < 8) return null;
  const local = input.transcript_path && path.join(path.dirname(input.transcript_path), "memory");
  const dir = local && fs.existsSync(path.join(local, "MEMORY.md")) ? local : GLOBAL_MEM;
  if (!dir || !fs.existsSync(path.join(dir, "MEMORY.md"))) return null;
  // MEMORY.md + the sub-indexes (index-*.md) it points to; the sub-indexes themselves are never picked
  const SUB = /^(index|indice)-.*\.md$/;
  const indexes = ["MEMORY.md", ...fs.readdirSync(dir).filter((f) => SUB.test(f))];
  const entries = parseIndex(indexes.map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n"))
    .filter((e, i, all) => !SUB.test(e.file) && all.findIndex((x) => x.file === e.file) === i);
  const seenFile = path.join(SEEN_DIR, String(input.session_id || "x").replace(/[^\w-]/g, "") + ".recall");
  let seen = [];
  try { seen = fs.readFileSync(seenFile, "utf8").split("\n").filter(Boolean); } catch {}
  const picks = rank(prompt, entries).filter((e) => !seen.includes(e.file) && fs.existsSync(path.join(dir, e.file))).slice(0, TOP);
  if (!picks.length) return null;
  fs.mkdirSync(SEEN_DIR, { recursive: true });
  fs.appendFileSync(seenFile, picks.map((p) => p.file).join("\n") + "\n");
  return "Memory recall (files matching this prompt, full text; background, may be dated):\n\n" +
    picks.map((p) => `### ${p.file}\n${body(path.join(dir, p.file))}`).join("\n\n");
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const idx = parseIndex([
    "- [Scheduler](scheduler.md) - nightly jobs, runs on the home server",
    "- [Scheduler dashboard](scheduler-dashboard.md) - status page for three teams",
    "- [Billing app · prezzi (08/11)](billing-app-prezzi.md) - three plans, 20% off yearly",
    "- [Billing app · website](billing-app-website.md) - own domain",
    "- [GitHub accounts](github-accounts.md) - one for work, one personal",
  ].join("\n"));
  assert.equal(idx.length, 5);
  assert.equal(rank("how is the scheduler doing?", idx, 1)[0].file, "scheduler.md");
  assert.equal(rank("quali sono i prezzi della billing app", idx, 1)[0].file, "billing-app-prezzi.md"); // Italian stem: prezzi
  assert.equal(rank("do A and B please", idx).length, 0);
  console.log("ok");
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    try {
      const text = recall(JSON.parse(raw));
      if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: text } }));
    } catch {}
  });
}
