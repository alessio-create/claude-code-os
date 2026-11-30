// PostToolUse (Edit|Write) on JS/TS files: runs the project's own TypeScript + ESLint and hands
// Claude the errors IN THE EDITED FILE. Adds context only, never blocks. Self-check: --test
const fs = require("fs"), path = require("path"), os = require("os");
const { execFile } = require("child_process");
const crypto = require("crypto");
const EXT = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/i;
const TIMEOUT = 40000, MAX_SHOWN = 10;
const SLOW = path.join(os.homedir(), ".claude", "worklogs", "slow-roots.json"); // projects whose tsc timed out are skipped for 24h

const norm = (p) => path.resolve(p).replace(/\\/g, "/").toLowerCase();

function findRoot(file) {
  let dir = path.dirname(file);
  while (true) {
    if (fs.existsSync(path.join(dir, "package.json"))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

// async so tsc and eslint run side by side; resolves stdout (non-zero exit = errors found), rejects on timeout
function run(args, cwd) {
  return new Promise((resolve, reject) => execFile(process.execPath, args, { cwd, encoding: "utf8", timeout: TIMEOUT, maxBuffer: 32 << 20 },
    (err, stdout) => (err && err.killed ? reject(new Error("timeout")) : resolve(String(stdout || "")))));
}

function slowRoots() { try { return JSON.parse(fs.readFileSync(SLOW, "utf8")); } catch { return {}; } }

// "src/a.ts(3,7): error TS2322: msg" -> only lines about `file`
function tscErrorsFor(output, root, file) {
  const mine = [], others = new Set();
  for (const line of output.split(/\r?\n/)) {
    const m = line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/);
    if (!m) continue;
    if (norm(path.resolve(root, m[1])) === norm(file)) mine.push(`line ${m[2]}: ${m[4]} ${m[5]}`);
    else others.add(m[1]);
  }
  return { mine, others: others.size };
}

async function typescript(root, file) {
  if (!/\.(ts|tsx|mts|cts)$/i.test(file)) return null;
  const ts = path.join(root, "node_modules", "typescript", "package.json");
  const config = ["tsconfig.app.json", "tsconfig.json"].map((c) => path.join(root, c)).find(fs.existsSync);
  if (!fs.existsSync(ts) || !config) return null;
  const slow = slowRoots();
  if (slow[root] && Date.now() - slow[root] < 864e5) return null;
  const bin = path.join(root, "node_modules", "typescript", require(ts).bin.tsc);
  // incremental cache per project in temp: repeat checks ~2x faster
  const info = path.join(os.tmpdir(), "claude-check-" + crypto.createHash("md5").update(config).digest("hex").slice(0, 10) + ".tsbuildinfo");
  try { return tscErrorsFor(await run([bin, "--noEmit", "-p", config, "--pretty", "false", "--incremental", "--tsBuildInfoFile", info], root), root, file); }
  catch {
    slow[root] = Date.now();
    try { fs.mkdirSync(path.dirname(SLOW), { recursive: true }); fs.writeFileSync(SLOW, JSON.stringify(slow)); } catch {}
    return null;
  }
}

async function eslint(root, file) {
  const pkg = path.join(root, "node_modules", "eslint", "package.json");
  const hasConfig = fs.readdirSync(root).some((f) => /^(eslint\.config\.|\.eslintrc)/.test(f));
  if (!fs.existsSync(pkg) || !hasConfig) return null;
  try {
    const out = await run([path.join(root, "node_modules", "eslint", "bin", "eslint.js"), "--format", "json", file], root);
    const res = JSON.parse(out || "[]")[0];
    return (res?.messages || []).filter((m) => m.severity === 2).map((m) => `line ${m.line}: ${m.message}${m.ruleId ? ` (${m.ruleId})` : ""}`);
  } catch { return null; }
}

async function check(input) {
  const file = input.tool_input?.file_path;
  if (!file || !EXT.test(file) || /[\\/](node_modules|dist|build)[\\/]/.test(file)) return null;
  const root = findRoot(file);
  if (!root) return null;
  const parts = [];
  const [ts, lint] = await Promise.all([typescript(root, file), eslint(root, file)]);
  if (ts?.mine.length)
    parts.push(`${ts.mine.length} TypeScript error(s)` + (ts.others ? ` (+ errors in ${ts.others} other file(s))` : "") + ":\n" + ts.mine.slice(0, MAX_SHOWN).join("\n"));
  if (lint?.length) parts.push(`${lint.length} ESLint error(s):\n` + lint.slice(0, MAX_SHOWN).join("\n"));
  if (!parts.length) return null;
  return `Check after editing ${path.basename(file)} (may be expected mid-change; fix before calling it done):\n` + parts.join("\n");
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const root = "C:/p";
  const r = tscErrorsFor("src/a.ts(3,7): error TS2322: Type 'x' is not 'y'.\nsrc/b.ts(1,1): error TS1: z\nnoise", root, "C:\\p\\src\\a.ts");
  assert.deepEqual(r.mine, ["line 3: TS2322 Type 'x' is not 'y'."]);
  assert.equal(r.others, 1);
  Promise.all([check({ tool_input: { file_path: "C:/x/readme.md" } }), check({ tool_input: { file_path: "C:/x/node_modules/a.ts" } })])
    .then((r) => { assert.deepEqual(r, [null, null]); console.log("ok"); });
} else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => {
    let input; try { input = JSON.parse(raw); } catch { return; }
    check(input).then((text) => {
      if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: text } }));
    }).catch(() => {});
  });
}
