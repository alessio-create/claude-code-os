// Work log + rehydrate. Adds context only, never blocks.
//   node worklog.js log        PostToolUse: one line per action -> ~/.claude/worklogs/<session>.log
//   node worklog.js rehydrate  SessionStart(compact): puts the log + git state back, word for word
//   node worklog.js --test     self-check
const fs = require("fs"), path = require("path"), os = require("os");
const { execFileSync } = require("child_process");
const DIR = path.join(os.homedir(), ".claude", "worklogs");
const KEEP_DAYS = 14, SHOW_LINES = 40;

const redact = (s) => s
  .replace(/sk-ant-[\w-]+/g, "sk-ant-***")
  .replace(/\b(gh[pousr]_|github_pat_)\w+/g, "$1***")
  .replace(/(bearer\s+)\S+/gi, "$1***")
  .replace(/((?:password|passwd|token|secret|api[_-]?key)\s*[=:]\s*)\S+/gi, "$1***");

function lineFor(input) {
  const t = input.tool_name, ti = input.tool_input || {};
  let what;
  if (t === "Bash" || t === "PowerShell") what = redact(String(ti.command || "").replace(/\s+/g, " ")).slice(0, 160);
  else what = String(ti.file_path || ti.notebook_path || "");
  if (!what) return null;
  const hhmm = new Date().toTimeString().slice(0, 5);
  return `${hhmm} ${t} ${what}` + (input.hook_event_name === "PostToolUseFailure" ? "  [FAILED]" : "");
}

function logFile(id) { return path.join(DIR, String(id || "unknown").replace(/[^\w-]/g, "") + ".log"); }

function prune() {
  const cutoff = Date.now() - KEEP_DAYS * 864e5;
  for (const f of fs.readdirSync(DIR))
    try { const p = path.join(DIR, f); if (fs.statSync(p).mtimeMs < cutoff) fs.unlinkSync(p); } catch {}
}

function log(input) {
  const line = lineFor(input);
  if (!line) return;
  fs.mkdirSync(DIR, { recursive: true });
  const f = logFile(input.session_id);
  if (!fs.existsSync(f)) prune(); // once per session
  fs.appendFileSync(f, line + "\n");
}

function git(cwd, args) {
  try { return execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8", timeout: 3000, stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
}

function rehydrate(input) {
  try { fs.unlinkSync(logFile(input.session_id).replace(/\.log$/, ".recall")); } catch {} // recall.js may re-inject memories lost in compaction
  const parts = [];
  let lines = [];
  try { lines = fs.readFileSync(logFile(input.session_id), "utf8").trim().split("\n"); } catch {}
  // collapse repeats (same action twice in a row)
  lines = lines.filter((l, i) => l.slice(6) !== (lines[i - 1] || "").slice(6)).slice(-SHOW_LINES);
  if (lines.length) parts.push(`Work log of this session (last ${lines.length} actions, verbatim, oldest first):\n` + lines.join("\n"));
  const cwd = input.cwd || process.cwd();
  const branch = git(cwd, ["branch", "--show-current"]);
  if (branch) {
    const status = git(cwd, ["status", "--short"]).split("\n").filter(Boolean);
    const lastCommits = git(cwd, ["log", "--oneline", "-3"]);
    parts.push(`Git in ${cwd}: branch ${branch}; ${status.length} changed file(s)` +
      (status.length ? ":\n" + status.slice(0, 20).join("\n") : "") + (lastCommits ? `\nLast commits:\n${lastCommits}` : ""));
  }
  if (!parts.length) return null;
  return "Context restored after compaction (from disk, not from the summary):\n\n" + parts.join("\n\n");
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  assert.equal(lineFor({ tool_name: "Read", tool_input: {} }), null);
  assert.match(lineFor({ tool_name: "Edit", tool_input: { file_path: "C:/x/a.ts" } }), /Edit C:\/x\/a\.ts$/);
  const l = lineFor({ tool_name: "Bash", tool_input: { command: "curl -H 'Authorization: Bearer abc123' x && export API_KEY=sk-ant-zzz ghp_abcdef" } });
  assert.ok(!/abc123|zzz|abcdef/.test(l), l);
  console.log("ok");
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    let input = {};
    try { input = JSON.parse(raw); } catch {}
    try {
      if (process.argv[2] === "log") log(input);
      else if (process.argv[2] === "rehydrate") {
        const text = rehydrate(input);
        if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: text } }));
      }
    } catch {} // a broken log must never break the session
  });
}
