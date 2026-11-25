# Skill Forge

A meta skill-builder for Claude Code. Three skills (`skill-builder`, `skill-amplifier`, `skill-doctor`, installed next to this folder) + a human-editable house style. Skills improve from their own use logs, not from a score.

## What's here

| Path | Purpose |
|---|---|
| `../skill-builder/` | Interview-driven creator for new skills. Runs intent → interview → research (optional) → draft → self-critique → install. |
| `../skill-amplifier/` | Use-log review. Lists what real sessions asked for and what they never touched, then proposes one change. Refuses to run without new use evidence. |
| `../skill-doctor/` | Structural linter. Frontmatter, naming, file structure, wikilinks. Reports only, never auto-fixes. |
| `program.md` | House style, and the only taste input in the forge. User-editable between sessions. |
| `logs/` | Per-skill changelogs **and use logs**. The use log is the yardstick, see *Why there is no rubric* below. |

## Install

Installed by the kit's `install.ps1` / `install.sh`: the skills go to `~/.claude/skills/<name>/` (Claude Code loads skills one folder deep), and this folder, with `program.md` and `logs/`, to `~/.claude/skills/skill-forge/`. Open a new session and `skill-builder`, `skill-amplifier`, `skill-doctor` and the example skill `shippable-frontend` are available.

Check a skill's structure any time by asking Claude to run `skill-doctor` on it.

## Use logs

`logs/` starts empty. After each real session where a skill was used, append one line to `logs/<skill>-uses.md`: date, what was asked, what the skill did, what went wrong. `skill-amplifier` refuses to run without new lines there.

## Why there is no rubric

There was one: six weighted criteria scored 0-5, with `skill-amplifier` keeping an edit only when the weighted score strictly increased. It ran 11 cycles on `shippable-frontend` and took it from 147 to 289 lines. Removed 2026-09-05, because:

- **The judge was the author.** The prescribed Haiku API call had no mechanism on this machine, so the model proposing each edit also scored it.
- **The criteria measured the document, not the work.** Five of six improved when text was added. Growth was the loop's only stable direction.
- **The yardstick moved.** When the score plateaued at 4.85 the rubric was rewritten to loosen two criteria, and an edit that had failed under the old wording passed unchanged under the new one.
- **It optimised against the wrong evidence.** Learnings from real sessions were reverted for costing 0.15; a 78-line example added purely because the scorer asked for it produced the 5.00 and became 27% of the file.

The use log replaces it. It is written by whoever ran the skill, it records what actually happened, and it can contradict you, the only property that matters in a yardstick.
