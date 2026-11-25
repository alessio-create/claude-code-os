---
name: skill-builder
description: Use when the user wants to create a new Claude Code skill from scratch. Runs a five-phase interview-research-draft-critique-install flow, checks the draft against skill-doctor and the house style in program.md, and never installs without showing the user the draft first.
---

# Skill Builder

Creates a new Claude Code skill via structured interview. When context is thin, can invoke an autoresearch sub-routine. Every draft passes `[[skill-doctor]]` and the house style before it is installed.

New skills start small. A skill earns its length from logged use, not from anticipation — see `[[skill-amplifier]]` for how it grows afterwards.

## When to use

- A user asks to "build", "create", "make", "draft", or "write" a new skill.
- A user describes a recurring task and asks if it should be a skill.

## When NOT to use

- To improve an existing skill — that is `[[skill-amplifier]]`.
- To validate format alone — that is `[[skill-doctor]]`.

## Path resolution

This skill references shared files in the forge folder, a sibling of this skill's folder:

- `<forge-root>` = `../../skill-forge/` from this file, i.e. `~/.claude/skills/skill-forge/` once installed.
- `<skills-root>` = `../../` from this file, i.e. `~/.claude/skills/`. New skills go here: Claude Code only loads skills one folder deep.
- `<forge-root>/program.md`, `<forge-root>/logs/`
- `references/interview-templates.md` (next to this file)

Works for both the repo and the installed copy.

## Setup before starting

Always read these files at the start of every invocation:
- `<forge-root>/program.md` — house style and user overrides.
- `references/interview-templates.md` — question pool.

## The five phases

### Phase 1: INTENT (1 question, free-form OK)

Ask the user, in plain language: **"What should this skill do, and when should it fire?"**

Capture a one-sentence purpose and a one-sentence trigger. If the user gave both up front in the request, skip the question and confirm: "Got it — building a skill that does X, fires when Y. Right?"

Exit when: both purpose and trigger are captured and confirmed.

### Phase 2: INTERVIEW (3–6 multi-choice questions)

Using `references/interview-templates.md` as the pool:
- Always include one trigger-clarity question.
- Pick the remaining 2–5 based on gaps in what Phase 1 revealed.
- Use `AskUserQuestion` with multi-choice options when possible.
- Ask one question at a time, not all at once.

While listening to answers, watch for the knowledge-gap signals listed in the templates file. If you spot one, flag it for Phase 3.

Exit when: enough info to draft, OR a knowledge gap was detected AND the user hasn't said "skip research".

### Phase 3: RESEARCH (only if gap detected)

This phase invokes an autoresearch sub-routine. Adapted from Karpathy's autoresearch pattern but for text research rather than ML experiments.

1. **PLAN.** Decompose the research question into 2–4 sub-questions. Present them to the user via `AskUserQuestion` (multi-select) and ask: "Confirm which sub-questions to research."
2. **GATHER.** For each confirmed sub-question, dispatch ONE parallel subagent of type `Explore` (read-only, capped) AND one `WebSearch` query. Each subagent returns ≤200 words.
3. **SYNTHESIZE.** Merge findings into a structured note with fields: `key_claims` (with sources), `contradictions`, `confidence` (high|medium|low per claim), `open_questions`.
4. **GATE.** Present the synthesis to the user. Ask: "accept, deepen, or skip?"
   - `accept` → feed into Phase 4 draft.
   - `deepen` → start another cycle on the open questions.
   - `skip` → discard and proceed without research.
5. **LOG.** Save the snapshot to `<forge-root>/logs/<skill-name>-research.md` (create if missing). Include all sources cited.

Hard stop: 3 cycles total per build session unless the user explicitly extends.

### Phase 4: DRAFT

Write the full SKILL.md to a temp path: `<skills-root>/<new-skill-name>/SKILL.md.draft`.

Required structure:
1. YAML frontmatter with `name` (kebab-case, matches folder name) and `description` (opens with "Use when…", ≥30 chars).
2. H1 title matching the human-readable skill name.
3. Sections (in this order): When to use, When NOT to use, Inputs, [the procedural body], Anti-patterns, Example.
4. A flowchart or numbered checklist if the procedural body has >3 sequential steps.
5. Anti-patterns must include the *why*, not just the rule.
6. The Example section must contain at least one realistic input → expected output pair.

If Phase 3 produced research, include a "Sources" section at the end citing every source used.

Apply `program.md` overrides (tone, length, custom rules).

Exit when: file is written.

### Phase 5: SELF-CRITIQUE

1. Run `[[skill-doctor]]` on the draft. If verdict is `fail`, surface to user and stop — do NOT proceed to scoring or saving.
2. Check the draft against `<forge-root>/program.md`: required sections present, tone imperative, one concrete example, anti-patterns carry their *why*.
3. Check what the draft cannot yet justify. Every rule in it is a guess until a use proves it — cut anything you added by anticipation rather than by request. Revise ONCE; do not loop.
4. Show the user the full draft and what you cut. On approval, rename `SKILL.md.draft` → `SKILL.md` and append a `built` entry to `<forge-root>/logs/<skill-name>.md`.
5. Create `<forge-root>/logs/<skill-name>-uses.md` with an H1 header. Without it the skill has no way to learn, and `[[skill-amplifier]]` will refuse to review it.

Exit when: skill is installed or explicitly discarded.

## Anti-patterns

- **Skipping Phase 1.** Even when the user gives a clear request, restate-and-confirm prevents building the wrong skill.
- **Asking all interview questions at once.** Defeats the discovery purpose. One question, one answer, adapt.
- **Researching without user confirmation of sub-questions.** Autoresearch loops burn tokens when pointed at the wrong target. Always gate on plan approval first.
- **Saving without showing the draft.** Always surface the full draft and the list of what you cut before installing. A skill the user has not read is a skill nobody owns.
- **Drafting long.** A first draft over ~120 lines is anticipation, not knowledge. Ship the short version; let logged use argue for more.
- **Infinite revision.** One self-critique revision pass, period. Beyond that, surface failures and let the user decide.
- **Writing the SKILL.md directly to the install location.** Always draft to `.draft` first, then rename only after Phase 5 passes.

## Example

User request: "Build a skill that audits a markdown file for SEO."

Phase 1: Capture purpose ("audit a .md file against SEO rules and produce a JSON report") and trigger ("when user asks to 'audit', 'check SEO', or 'review' a markdown file"). Confirm.

Phase 2: Ask 4 questions —
- Trigger: when exactly? → "When user says 'audit' AND mentions a markdown file"
- Input: → "A file path"
- Output: → "A JSON report with pass/fail per rule"
- Verification: → "Re-read the file after writing"

Phase 3: SKIP (no knowledge gap — SEO basics are stable).

Phase 4: Draft `~/.claude/skills/seo-audit/SKILL.md.draft` with frontmatter, the 6 required sections, a checklist of SEO rules, anti-patterns, and an example invocation.

Phase 5: Doctor passes. House-style check passes. Cut two speculative rules the user never asked for, show the draft, get approval, rename to `SKILL.md`, create the empty use log. Tell user: "Installed seo-audit at ~/.claude/skills/seo-audit/SKILL.md, 74 lines. Use log created — it reviews from there."

## Sources

(none — this skill itself was hand-authored; no autoresearch used.)
