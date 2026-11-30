# Claude Code OS

**Run your work from Claude Code, with a setup that gets better every week.**

Memory that writes itself at the end of each session. Agents that learn from their own mistakes. Skills that improve from real use, not from a score.

This is the system I run my own work on: client delivery, content, websites and internal tools. These are the parts that hold up after months of daily use, with my client details taken out.

```mermaid
flowchart LR
    S[Session] -->|ends| H[memory-distill hook]
    H --> M[(Memory<br>one fact per file)]
    M -->|loaded next session| S
    S --> A[Agents do the work]
    A -->|one line per mistake| L[(Lessons)]
    U[Your verdicts] --> L
    L --> C[coach agent]
    C -->|one cited change per agent| A
    A -->|use logs| F[Skill Forge]
    F -->|one change per real use| A
```

## What's inside

| Part | What it does |
|---|---|
| [`hooks/memory-distill.ps1`](hooks/memory-distill.ps1) | When a session ends, a background Claude reads the conversation and saves only what lasts: your corrections, decisions with dates, pointers. Short sessions are skipped. It never records secrets. |
| [`hooks/worklog.js`](hooks/worklog.js) | Logs one line per action, and after a long session is compacted puts the last 40 actions and the git state back, word for word. Secrets in commands are masked. |
| [`hooks/recall.js`](hooks/recall.js) | On every prompt, finds the memory files that match it and hands Claude their full text, once per session. Plain word matching on your memory index, no embeddings. |
| [`hooks/briefing.js`](hooks/briefing.js) | At the start of a session: what other sessions did since the last one, the git state of the folder, and the last 7 days of spend. |
| [`hooks/reminders.js`](hooks/reminders.js) | One line of context before a force-push, a `reset --hard`, a push to main, or a commit with a `.env` file or an Anthropic API key staged. It reminds; it never blocks and never asks. |
| [`hooks/fail-alarm.js`](hooks/fail-alarm.js) | When the same action fails 3 times in a session, tells Claude to stop retrying variations and find the cause. |
| [`hooks/check-edit.js`](hooks/check-edit.js) | After an edit to a JS or TS file, runs the project's own TypeScript and ESLint and reports only the errors in the file just edited. |
| [`hooks/session-cost.js`](hooks/session-cost.js) | At the end of a session, records its tokens and what they would cost at API list price, subagents included. `--report` shows the week by project. |
| [`agents/coach.md`](agents/coach.md) | The improvement cycle. Reads every agent's lessons and your verdicts, and writes **one** cited change per agent. No scores: the judges are real mistakes and your own words. |
| [`agents/fact-checker.md`](agents/fact-checker.md) | The gate before anything ships. Every claim checked at the primary source, with a verdict per claim. |
| [`agents/design-critic.md`](agents/design-critic.md) | Reviews a built page with measurements only: contrast ratios, overflow at 5 widths, content stuck at opacity 0, print, reduced motion. Returns SHIP or REWORK. |
| [`skills/`](skills) | **Skill Forge**: `skill-builder` interviews you and writes a new skill, `skill-doctor` lints it, `skill-amplifier` improves it from its use log. Plus `shippable-frontend`, a skill for building UI that doesn't look AI-generated. [Why there is no scoring rubric](skills/skill-forge/README.md#why-there-is-no-rubric). |
| [`skills/pre-call-dossier`](skills/pre-call-dossier) | Researches a prospect before a sales call and writes the call plan. One rule runs through it: saying they *have* something needs one source, saying they *lack* something needs two, one of them a direct check. Built after four wrong "they don't have X" claims on one real prospect. |
| [`skills/signal-engine`](skills/signal-engine) | Sets up a weekly nurture engine for any business as scheduled Claude routines: a 3-item news email to a list that opted in, who clicked or replied, a hot list handed to a human to call, and optional LinkedIn matching. Topics are chosen from measured demand and the list's own clicks. Every hard rule in it cost a real failure. |
| [`skills/catalyst`](skills/catalyst) | A quality protocol for content that has to convert: a depth ladder (definition to proprietary evidence), the four reader states, seven catalysts to inject, a banned lexicon and a 10-check gate that can fail a piece. |
| [`skills/brief-to-proposal`](skills/brief-to-proposal) | Turns a client brief into a verified analysis and a proposal deck: three research agents in parallel (search, paid competitors, tech and tracking), twelve required sections, one closed price. |
| [`lessons/`](lessons) | The shared lessons file every agent reads before working. |
| [`memory/`](memory) | An example of the memory format: an index of one line per memory, and one fact per file with **Why** and **How to apply**. |
| [`CLAUDE.md.example`](CLAUDE.md.example) | The operating rules: check before asking, verify before "done", one delivery per pull request, numbers only from sources. |

## Install

Windows:
```powershell
git clone https://github.com/alessio-create/claude-code-os
cd claude-code-os; .\install.ps1
```

macOS / Linux:
```sh
git clone https://github.com/alessio-create/claude-code-os
cd claude-code-os && sh install.sh
```

The installer copies everything into `~/.claude` and **never overwrites** a file you already have. It never edits your `settings.json`: it prints the manual steps instead.

### Turning the hooks on

Hooks do nothing until `settings.json` points at them. Copy the entries you want from [`hooks/settings.example.json`](hooks/settings.example.json) into the `hooks` section of `~/.claude/settings.json`. Each hook is independent, so you can take one and leave the rest.

- The seven `.js` hooks need only Node and run on Windows, macOS and Linux. The memory hook (`memory-distill.ps1`) is Windows PowerShell only for now.
- The example uses `$HOME`, which works where hook commands run in a POSIX shell. If yours run in PowerShell or cmd, write the full path.
- Check any hook before wiring it: `node ~/.claude/hooks/worklog.js --test` prints `ok`.
- `recall.js` and `briefing.js` read the memory folder of the project you are in. Set `CLAUDE_MEMORY_DIR` to add a fallback folder, and `BRIEFING_CHANGELOG` to a markdown log if you keep one.
- `session-cost.js` carries a price table dated 2026-11-03. Update it when prices change; a model it does not know counts as $0.

## The ideas behind it

- **Remind, never block.** Every hook here adds context and leaves the decision to Claude and to you. A hook that refuses an action also refuses it the one time you needed it.

- **Write lessons down, or lose them.** Every agent ends a job by adding one line to its lessons file. A lesson nobody wrote down is gone.
- **One change at a time.** The coach changes one thing per agent per cycle, so you can tell what worked.
- **The author is not the judge.** A model grading its own edits rewards longer files. Real mistakes and your verdicts are the yardstick.
- **Files shrink as well as grow.** Adding three lines means finding three to delete.

## License

MIT. Built by [Alessio D'Aleo](https://github.com/alessio-create) with Claude Code.
