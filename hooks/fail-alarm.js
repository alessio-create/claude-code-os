// PostToolUseFailure: when the SAME action fails 3+ times in a session, tell Claude to stop
// retrying and debug. Adds context only, never blocks. Self-check: node fail-alarm.js --test
const fs = require("fs"), path = require("path"), os = require("os");
const DIR = path.join(os.homedir(), ".claude", "worklogs"); // <session>.fails, pruned by worklog.js
const LIMIT = 3;

// same command / same file = same action (whitespace and quoting differences ignored)
function keyFor(input) {
  const t = input.tool_name, ti = input.tool_input || {};
  const what = ti.command ?? ti.file_path ?? ti.notebook_path ?? ti.url ?? ti.pattern ?? JSON.stringify(ti);
  return `${t}: ${String(what).replace(/["'`]/g, "").replace(/\s+/g, " ").trim().slice(0, 120)}`;
}

function bump(counts, input) {
  const k = keyFor(input);
  counts[k] = (counts[k] || 0) + 1;
  if (counts[k] < LIMIT) return null;
  const err = String(input.error || "").replace(/\s+/g, " ").slice(0, 300);
  return `Reminder: "${k}" has now failed ${counts[k]} times this session. Stop retrying variations: ` +
    `read the full error, state one hypothesis for the root cause, test it, and if still stuck tell the user what is blocking.` +
    (err ? ` Last error: ${err}` : "");
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const c = {}, f = (command) => bump(c, { tool_name: "Bash", tool_input: { command }, error: "Exit code 1" });
  assert.equal(f("npm test"), null);
  assert.equal(f("npm  test"), null);           // spacing ignored
  assert.equal(f("npm run build"), null);       // different action, own count
  assert.match(f(`"npm" test`), /failed 3 times/);
  assert.match(f("npm test"), /failed 4 times/);
  console.log("ok");
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    try {
      const input = JSON.parse(raw);
      if (input.is_interrupt) return; // the user pressed stop: not a failure
      const file = path.join(DIR, String(input.session_id || "x").replace(/[^\w-]/g, "") + ".fails");
      let counts = {};
      try { counts = JSON.parse(fs.readFileSync(file, "utf8")); } catch {}
      const text = bump(counts, input);
      fs.mkdirSync(DIR, { recursive: true });
      fs.writeFileSync(file, JSON.stringify(counts));
      if (text) process.stdout.write(JSON.stringify({ systemMessage: text, hookSpecificOutput: { hookEventName: "PostToolUseFailure", additionalContext: text } }));
    } catch {}
  });
}
