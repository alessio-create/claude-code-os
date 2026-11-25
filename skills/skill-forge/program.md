# Skill Forge — House Style

> **This file is user-editable and it is the only taste input in the forge.** `skill-builder` and `skill-amplifier` read it at the start of every run. Changes take effect on the next invocation.
>
> It sat with an empty "Your rules" section for three months while the machine ran 11 self-graded improvement cycles on one skill. That ratio was the problem. If you have an opinion about how skills here should read, it belongs below, not in a rubric.

## The one rule that matters

**A skill grows only from a logged use.** Every rule, checklist item and reference file must be traceable to a real session that needed it. A rule with zero mentions in the use log after 10 uses gets deleted, not defended.

Corollary: new skills start short. Length is earned afterwards, one logged use at a time.

## Length & shape

- Under ~150 lines. Past that, either the skill does two jobs, or it is restating itself.
- Say each rule **once**. If it appears in the rules table, it does not also need a checklist item and an anti-pattern bullet — that is how one skill reached 289 lines with every major rule stated three times.
- Extended material goes in `references/`, and only if a use has actually opened it.
- One H1. H2 for sections. A numbered procedure when there are more than 3 sequential steps.

## Required sections

Only three are non-negotiable: **when to use / when not**, the **procedure**, and **anti-patterns with their why** (without the why, the model drifts back to defaults on second use).

Everything else — Inputs, Example, References — include it when it carries weight, skip it when it does not. Six of the seven skills in this estate omit most of them and work fine; that is evidence about the standard, not about the skills.

## Tone

- Terse and imperative. "Do X" beats "you might consider doing X".
- No marketing language: no "powerful", "seamless", "robust".
- No hedging: no "as an AI", "I think", "it might be possible".
- Cite sources inline when research-derived: `(source: <url>)`.

## Frontmatter

- `name` is lowercase kebab-case and matches the folder name.
- `description` names the trigger conditions and **stays under ~50 words**. It loads into context every session for every skill; a description that lists features instead of triggers is a tax paid on every conversation that never uses the skill.

## Anti-patterns every skill should name

- Drifting back to default LLM behavior on second use.
- Doing more than the user asked.
- Claiming success without verifying it.
- Substituting a different tool silently when the prescribed one is unavailable.

## Your rules

**Motion is part of the deliverable, not a polish item.** Every marketing surface ships one orchestrated moment — an entrance sequence, a scroll-linked reveal, a sticky transition — plus consistent interaction feedback. A page that does not move is unfinished, not "clean". Effects scattered over five sections is the opposite failure: one moment, done properly.

**Two motion tiers, chosen by audience and never by taste.**

| Tier | Where | Budget |
|---|---|---|
| **Sober** | client sites for regulated professionals (legal, accounting, medical) | entrance fades ≤400ms, ≤8px of travel, one scroll-linked element per page. Motion confirms structure, it never performs. |
| **Expressive** | your own brands, launch and campaign landings | pinned sections, staggered grids, marquees, page transitions — still one signature moment, not five. |

**No 3D, no WebGL, no canvas scenes, no animation library.** Native CSS first (`animation-timeline`, `@starting-style`, view transitions); `IntersectionObserver` only where CSS cannot reach. A later session proposing three.js, GSAP, Lottie or Framer Motion is proposing exactly what this rule excludes — decided 2026-08-26, deliberately, not an oversight.

**Layout is a decision.** Name the page grid before the first line of JSX and break it once, on purpose. Full-width centered sections stacked vertically is the default this estate exists to avoid.

**The author does not grade the work.** Motion and layout craft are scored by `design-critic` on measured evidence. A rule the critic cannot measure does not belong in a skill — that is the same failure as the rubric.
