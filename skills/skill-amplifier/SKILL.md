---
name: skill-amplifier
description: Use when asked to improve, sharpen, tighten or "amplify" an existing Claude Code skill. Reviews the skill against its own use log — applies what real sessions proved, deletes what they never touched — one change at a time, on approval. Refuses to run without new use evidence.
---

# Skill Amplifier

Improves a skill from the record of how it was actually used. No scores, no self-grading, no ratchet.

## Why it works this way

The previous version scored each edit against a rubric, kept anything that scored higher, and reverted the rest. Three things broke it, and they are worth naming because they are easy to rebuild by accident:

- **The judge was the author.** The scoring model was the same model proposing the edit. Nothing external ever disagreed.
- **The rubric measured the document, not the work.** Five of its six criteria got better when text was added, so the skill grew every cycle by construction.
- **When the score stalled, the rubric got rewritten** — and an edit that had failed then passed unchanged.

Net result over 11 cycles on `shippable-frontend`: 147 → 289 lines, three reference files that 13 real sessions never once opened, and a shipped rule the use log had already proven wrong. Use evidence is the only signal that can contradict you. Everything here runs off it.

## When to use

- A user asks to improve, sharpen, tighten or amplify an existing skill.
- A skill's use log has accumulated entries since the last review.

## When NOT to use

- To draft a new skill — that is `[[skill-builder]]`.
- To check structure or naming — that is `[[skill-doctor]]`, which runs first here anyway.
- **When the use log has fewer than 3 new entries since the last review.** Stop and say so. No evidence, no cycle — this is the rule that keeps the skill from growing on speculation.

## Inputs

- Required: path to a `SKILL.md`.
- Its use log at `<forge-root>/logs/<skill-name>-uses.md`. If none exists, stop: the skill has no evidence to improve from.

`<forge-root>` is `../../skill-forge/` from this file, i.e. `~/.claude/skills/skill-forge/` once installed.

## Procedure

### 1. Pre-check

Run `[[skill-doctor]]`. On `fail`, surface its JSON and abort — structural breakage makes everything downstream noise.

### 2. Read the evidence

Read the target SKILL.md, its use log in full, and `<forge-root>/program.md` for house style. Then build two lists.

**Unapplied learnings.** Every entry's Notes field that asked for a change the skill does not yet make. Quote the entry date and the request. A learning that appears in two or more entries goes to the top.

**Dead weight.** Every rule, section, checklist item and reference file that appears in **zero** use entries. Grep for its distinctive terms across the whole log — if the log never mentions it after 10 uses, it is not earning its tokens.

Report both lists to the user before proposing anything.

### 3. Propose exactly one change

Pick the highest-value item from either list — an unapplied learning that recurs, or the largest piece of dead weight. Show the exact edit as a diff. Name the use entry that justifies it.

One change per run. Not because a ratchet demands it, but because a change you cannot attribute to a specific entry is a change you cannot later defend or reverse.

### 4. Apply on approval, then log

Append to `<forge-root>/logs/<skill-name>.md`:

```markdown
## <YYYY-MM-DD> — review
- Change: <one sentence>
- Justified by: <use entry date + the quoted line>
- Lines: <before> → <after>
- Remaining unapplied: <n>   Remaining dead weight: <n>
```

Line counts, not scores. A skill that grows should have to say so out loud.

## Anti-patterns

- **Scoring the skill.** *Why:* a number invented by the same model that wrote the edit is not a measurement, and it will drift upward forever. *Apply:* if you catch yourself computing a weighted total, stop — the use log is the yardstick.
- **Proposing improvements the log did not ask for.** *Why:* this is exactly how 142 lines of unused rules arrived. *Apply:* every proposed addition cites a dated use entry, or it is not proposed.
- **Only ever adding.** *Why:* a review that never deletes is an accretion loop with better manners. *Apply:* if the dead-weight list is non-empty and you have proposed three additions in a row, the next change must be a deletion.
- **Rewriting the standard to unblock yourself.** *Why:* when the yardstick moves to fit the work, it has stopped being a yardstick. *Apply:* `program.md` changes are a separate, deliberate act — never part of a review run.
- **Trusting the log blindly.** *Why:* entries are written by the same model that did the work, so they over-report compliance. *Apply:* when an entry claims a step ran, check the artifact it should have produced — a claimed screenshot with no path is not a screenshot.

## Example

Input: `shippable-frontend/SKILL.md`, 13 uses logged, last review 2026-06-02.

```
Unapplied learnings (7, top 3):
  2026-06-13 #7  "No Playwright MCP on Windows -> verified via headless Chrome"
                 — recurs in #8, #9, #10, #11, #12. Skill mandates a tool that was
                   unavailable in 5 consecutive sessions and documents no fallback.
  2026-05-24 #2  "below 4% reads as nothing on dark" — SKILL.md line 123 still says ≤6%.
  2026-05-24 #3  "tsc -b --noEmit proved more reliable than visual checks throughout."

Dead weight (references + 6 rules):
  references/stack-fallbacks.md   0 mentions / 13 uses  (every project was Tailwind)
  references/image-strategy.md    0 mentions / 13 uses
  "Customize shadcn"              0 mentions — the word never appears in the log
  "Max ~400 lines per component"  0 mentions — use #4 shipped 365 unremarked

Proposed (1): add the headless-Chrome fallback to step 5.
  Justified by: 2026-06-13 use #7, recurring through #12.
```

On approval, apply, log, stop. The remaining six learnings wait for the next run.
