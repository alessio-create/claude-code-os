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

The installer copies everything into `~/.claude` and **never overwrites** a file you already have. It then prints the two manual steps: your `CLAUDE.md`, and the hook line for `settings.json`. The memory hook is Windows PowerShell only for now.

## The ideas behind it

- **Write lessons down, or lose them.** Every agent ends a job by adding one line to its lessons file. A lesson nobody wrote down is gone.
- **One change at a time.** The coach changes one thing per agent per cycle, so you can tell what worked.
- **The author is not the judge.** A model grading its own edits rewards longer files. Real mistakes and your verdicts are the yardstick.
- **Files shrink as well as grow.** Adding three lines means finding three to delete.

## License

MIT. Built by [Alessio D'Aleo](https://github.com/alessio-create) with Claude Code.
