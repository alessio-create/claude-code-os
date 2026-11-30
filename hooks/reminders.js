// PreToolUse hook: REMINDERS ONLY. Never blocks, never asks; adds one line to Claude's context
// (and shows it to the user) when a sensitive action comes up. Self-check: node reminders.js --test
const { execFileSync } = require("child_process");

// Add your own. RULES match shell commands; PROTECTED matches the path of a file about to be edited
// (lower case, forward slashes), e.g. [/\/generated\//, "generated files are rebuilt by the build: edit the source instead."]
const PROTECTED = [];
const RULES = [
  [/\bgit\b[^;&|]*\bpush\b[^;&|]*\s(--force(-with-lease)?|-f)\b/, "force-push rewrites remote history: make sure that is intended."],
  [/\bgit\b[^;&|]*\breset\b[^;&|]*--hard\b/, "git reset --hard throws away uncommitted work: check git status first."],
  [/\bgit\b[^;&|]*\bpush\b[^;&|]*\b(main|master)\b/, "pushing straight to main: if this repo works through pull requests, open one instead."],
  [/\bgit\b[^;&|]*\badd\b[^;&|]*\.env\b/, "staging a .env file: secrets must not be committed."],
];

function remindersFor(input) {
  const t = input.tool_name, ti = input.tool_input || {};
  const out = [];
  if (/^(Edit|Write|NotebookEdit)$/.test(t)) {
    const f = String(ti.file_path || ti.notebook_path || "").replace(/\\/g, "/").toLowerCase();
    for (const [re, msg] of PROTECTED) if (re.test(f)) out.push(msg);
  }
  if (t === "Bash" || t === "PowerShell") {
    const cmd = String(ti.command || "");
    for (const [re, msg] of RULES) if (re.test(cmd)) out.push(msg);
    if (/\bgit\b[^;&|]*\bcommit\b/.test(cmd)) out.push(...stagedSecrets(input.cwd));
  }
  return out;
}

// Known gap: checks what is staged BEFORE the command runs, so `git add -A && git commit` in one call is missed.
function stagedSecrets(cwd) {
  try {
    const git = (args) => execFileSync("git", ["-C", cwd || ".", ...args], { encoding: "utf8", timeout: 3000 });
    const out = [];
    if (/(^|\/)\.env(\.|$)/m.test(git(["diff", "--cached", "--name-only"]))) out.push("a .env file is staged for this commit.");
    if (/^\+.*sk-ant-[A-Za-z0-9_-]{10,}/m.test(git(["diff", "--cached", "-U0"]))) out.push("an Anthropic API key (sk-ant-...) is in the staged changes.");
    return out;
  } catch { return []; }
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const bash = (command) => remindersFor({ tool_name: "Bash", tool_input: { command } }).length;
  assert.equal(bash("git push --force origin feat"), 1);
  assert.equal(bash("git push -f"), 1);
  assert.equal(bash("git push origin main"), 1);
  assert.equal(bash("git reset --hard HEAD~1"), 1);
  assert.equal(bash("git add .env"), 1);
  assert.equal(bash("git push origin feat/x"), 0);
  assert.equal(bash("git status && npm test"), 0);
  assert.equal(bash("ls -f"), 0);
  const edit = (p) => remindersFor({ tool_name: "Edit", tool_input: { file_path: p } }).length;
  assert.equal(edit("C:\\work\\app\\src\\loop.ts"), 0); // no PROTECTED rules by default
  PROTECTED.push([/\/generated\//, "generated file"]);
  assert.equal(edit("C:\\work\\app\\generated\\api.ts"), 1);
  assert.equal(edit("C:/work/app/src/api.ts"), 0);
  console.log("ok");
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    let input = {};
    try { input = JSON.parse(raw); } catch {}
    const msgs = remindersFor(input);
    if (!msgs.length) return;
    const text = "Reminder: " + msgs.join(" ");
    process.stdout.write(JSON.stringify({
      systemMessage: text,
      hookSpecificOutput: { hookEventName: "PreToolUse", additionalContext: text },
    }));
  });
}
