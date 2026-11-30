// SessionEnd: tokens + API-equivalent cost of the session (subagents included) -> ~/.claude/usage/sessions.csv
//   node session-cost.js          hook mode (reads hook JSON on stdin)
//   node session-cost.js --report [days=7]   totals by project and model
//   node session-cost.js --test
// "API-equivalent": what the same tokens would cost on the API at list price. On a subscription you do not pay
// this; it is the yardstick for comparing sessions.
// Prices: Anthropic's public API price list as of 2026-11-03. Update PRICES when they change; an unknown model counts as $0.
const fs = require("fs"), path = require("path"), os = require("os");
const CSV = path.join(os.homedir(), ".claude", "usage", "sessions.csv");
const HEAD = "ended,session,project,topic,models,calls,input,output,cache_write,cache_read,usd,usd_subagents";

// $/MTok [input, output, cache read]; cache write = 1.25x input (5 min) or 2x (1 h). Most specific prefix first.
const PRICES = [
  ["claude-fable-5-2", 8, 40, 0.2], ["claude-mythos-5-2", 8, 40, 0.2],
  ["claude-fable-5-1", 10, 50, 0.25], ["claude-mythos-5-1", 10, 50, 0.25], ["claude-fable-5", 10, 50, 1], ["claude-mythos-5", 10, 50, 1],
  ["claude-opus-5-5", 4, 20, 0.2], ["claude-opus-5", 5, 25, 0.5], ["claude-opus-4-1", 15, 75, 1.5], ["claude-opus-4", 5, 25, 0.5], // opus-4 = 4.5 to 4.8
  ["claude-sonnet-5-5", 2, 10, 0.1], ["claude-sonnet-5", 2, 10, 0.2], ["claude-sonnet-4", 3, 15, 0.3],
  ["claude-haiku-5-5", 0.1, 0.5, 0.01], ["claude-haiku-4-5", 1, 5, 0.1],
];
const priceFor = (model) => PRICES.find(([p]) => String(model).startsWith(p));

function callCost(model, u) {
  const p = priceFor(model);
  if (!p) return 0;
  let [, inp, out, read] = p;
  const cw = u.cache_creation || {};
  const w1h = cw.ephemeral_1h_input_tokens ?? 0, w5m = cw.ephemeral_5m_input_tokens ?? ((u.cache_creation_input_tokens || 0) - w1h);
  const prompt = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  if (model.startsWith("claude-haiku-5-5") && prompt > 100000) { inp = 0.5; out = 2.5; read = 0.05; } // long-prompt tier
  const fast = u.speed === "fast" ? 2 : 1;
  return fast * ((u.input_tokens || 0) * inp + (u.output_tokens || 0) * out + (u.cache_read_input_tokens || 0) * read +
    w5m * inp * 1.25 + w1h * inp * 2) / 1e6;
}

// one transcript -> totals; the same API call appears on several lines, keep the last usage per message id
function tally(file) {
  const calls = new Map();
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.includes('"usage"')) continue;
    let e; try { e = JSON.parse(line); } catch { continue; }
    const m = e.message;
    if (!m?.usage || !m.model || m.model.startsWith("<")) continue;
    calls.set(m.id || e.requestId || e.uuid, { model: m.model, u: m.usage });
  }
  const t = { calls: calls.size, input: 0, output: 0, cache_write: 0, cache_read: 0, usd: 0, models: {} };
  for (const { model, u } of calls.values()) {
    t.input += u.input_tokens || 0; t.output += u.output_tokens || 0;
    t.cache_write += u.cache_creation_input_tokens || 0; t.cache_read += u.cache_read_input_tokens || 0;
    const c = callCost(model, u); t.usd += c; t.models[model] = (t.models[model] || 0) + c;
  }
  return t;
}

// first real user message, as a short label (commas stripped: plain CSV)
function topicOf(tp) {
  for (const line of fs.readFileSync(tp, "utf8").split("\n", 400)) {
    if (!line.includes('"type":"user"')) continue;
    let e; try { e = JSON.parse(line); } catch { continue; }
    const c = e.message?.content, t = typeof c === "string" ? c : Array.isArray(c) ? (c.find((b) => b.type === "text") || {}).text : "";
    if (t && !/^\s*</.test(t) && !e.isMeta) return t.replace(/[\s,"]+/g, " ").trim().slice(0, 60);
  }
  return "";
}

function record(input) {
  const tp = input.transcript_path;
  if (!tp || !fs.existsSync(tp)) return;
  const main = tally(tp);
  const subDir = path.join(path.dirname(tp), path.basename(tp, ".jsonl"), "subagents");
  let subUsd = 0;
  try { for (const f of fs.readdirSync(subDir)) if (f.endsWith(".jsonl")) { const s = tally(path.join(subDir, f)); subUsd += s.usd;
    for (const k of ["calls", "input", "output", "cache_write", "cache_read"]) main[k] += s[k];
    for (const [m, c] of Object.entries(s.models)) main.models[m] = (main.models[m] || 0) + c; } } catch {}
  if (!main.calls) return;
  const cwd = input.cwd || (fs.readFileSync(tp, "utf8").slice(0, 20000).match(/"cwd":"((?:[^"\\]|\\.)*)"/) || [])[1]?.replace(/\\\\/g, "\\");
  const project = path.basename(cwd || "") || "?";
  const models = Object.entries(main.models).sort((a, b) => b[1] - a[1]).map(([m]) => m.replace("claude-", "")).join(" ");
  const row = [(input.ended || new Date()).toISOString().slice(0, 16), input.session_id, project, topicOf(tp), models, main.calls, main.input, main.output,
    main.cache_write, main.cache_read, (main.usd).toFixed(2), subUsd.toFixed(2)].join(",");
  fs.mkdirSync(path.dirname(CSV), { recursive: true });
  // a resumed session ends again: replace its row instead of adding a second one
  const rows = fs.existsSync(CSV) ? fs.readFileSync(CSV, "utf8").trim().split("\n").slice(1).filter((r) => r.split(",")[1] !== input.session_id) : [];
  fs.writeFileSync(CSV, [HEAD, ...rows, row].join("\n") + "\n");
}

function report(days = 7) {
  if (!fs.existsSync(CSV)) return console.log("no sessions logged yet");
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 16);
  const rows = fs.readFileSync(CSV, "utf8").trim().split("\n").slice(1).map((r) => r.split(",")).filter((r) => r[0] >= since);
  const by = (i) => { const o = {}; for (const r of rows) o[r[i]] = (o[r[i]] || 0) + +r[10]; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const total = rows.reduce((s, r) => s + +r[10], 0), sub = rows.reduce((s, r) => s + +r[11], 0);
  console.log(`Last ${days} days: ${rows.length} sessions, $${total.toFixed(2)} API-equivalent ($${sub.toFixed(2)} in subagents)`);
  console.log("By project: " + by(2).slice(0, 8).map(([k, v]) => `${k} $${v.toFixed(2)}`).join(" | "));
  console.log("Top sessions:\n" + [...rows].sort((a, b) => b[10] - a[10]).slice(0, 8).map((r) => `  $${r[10].padStart(7)}  ${r[0].slice(5, 10)}  ${r[5].padStart(5)} calls  ${r[4]}  "${r[3]}"`).join("\n"));
}

if (process.argv[2] === "--test") {
  const assert = require("assert");
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
  // Opus 5.5: 1M out = $20; 1M cache read = $0.20; 1M 1h write = $8; fast doubles
  close(callCost("claude-opus-5-5", { output_tokens: 1e6 }), 20);
  close(callCost("claude-opus-5-5", { cache_read_input_tokens: 1e6 }), 0.2);
  close(callCost("claude-opus-5-5", { cache_creation_input_tokens: 1e6, cache_creation: { ephemeral_1h_input_tokens: 1e6, ephemeral_5m_input_tokens: 0 } }), 8);
  close(callCost("claude-opus-5-5", { output_tokens: 1e6, speed: "fast" }), 40);
  close(callCost("claude-haiku-4-5-20251001", { input_tokens: 1e6 }), 1);
  assert.equal(callCost("gpt-x", { input_tokens: 1e6 }), 0);
  console.log("ok");
} else if (process.argv[2] === "--report") report(+process.argv[3] || 7);
else if (process.argv[2] === "--backfill") { // one-off: log past transcripts of the last N days
  const root = path.join(os.homedir(), ".claude", "projects"), cutoff = Date.now() - (+process.argv[3] || 7) * 864e5;
  let n = 0;
  for (const dir of fs.readdirSync(root)) for (const f of (() => { try { return fs.readdirSync(path.join(root, dir)); } catch { return []; } })()) {
    const tp = path.join(root, dir, f);
    if (!f.endsWith(".jsonl")) continue;
    const mtime = fs.statSync(tp).mtime;
    if (mtime < cutoff) continue;
    try { record({ transcript_path: tp, session_id: f.slice(0, -6), ended: mtime }); n++; } catch {}
  }
  console.log(`backfilled ${n} sessions`); report(+process.argv[3] || 7);
}
else {
  let raw = "";
  process.stdin.on("data", (d) => (raw += d)).on("end", () => { try { record(JSON.parse(raw)); } catch {} });
}
