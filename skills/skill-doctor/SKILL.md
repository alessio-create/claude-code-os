---
name: skill-doctor
description: Use when asked to lint, validate, or audit one or more Claude Code skills before they get installed, edited, or scored. Checks frontmatter, naming, file structure, and wikilink integrity. Does NOT auto-fix — reports only.
---

# Skill Doctor

A read-only structural and naming validator for Claude Code skills. Runs before any token-expensive operation in `[[skill-amplifier]]` and as a sanity check at the end of `[[skill-builder]]` Phase 5.

## When to use

- A user asks to "lint", "validate", "audit", or "check" a skill.
- Before `skill-amplifier` runs its ratchet loop (mandatory pre-check).
- As the final gate in `skill-builder` before installing a new skill.

## When NOT to use

- To improve or rewrite skills — that is `[[skill-amplifier]]`.
- To draft new skills — that is `[[skill-builder]]`.

## Inputs

- A path to a single SKILL.md, OR
- A path to a folder containing one or more skill subfolders.

## Checklist

Run these checks in order. Stop at the first **fatal** failure; collect all **warning** issues and report at the end.

### Frontmatter (fatal if missing or malformed)
1. The file begins with `---\n`, contains valid YAML, and closes with `\n---\n`.
2. Frontmatter contains a non-empty string `name` field.
3. Frontmatter contains a non-empty string `description` field.
4. `description` is at least 30 characters.

### Naming (fatal)
5. `name` matches the regex `^[a-z][a-z0-9-]*[a-z0-9]$` (lowercase kebab-case).
6. `name` equals the parent directory name.

### Body (warning unless empty)
7. Body length after frontmatter is at least 100 characters. (Fatal if 0.)
8. Body contains at least one H2 section header.
9. Body contains at least one "When NOT to use" or "Anti-patterns" section if total length exceeds 50 lines.

### File structure (warning)
10. Only `SKILL.md` lives at the skill-folder root. Other files are warnings.
11. Subdirectories are limited to `references/`, `scripts/`, `assets/`. Anything else is fatal.

### Wikilinks (warning)
12. For every `[[name]]` reference found in the body, the target exists somewhere reachable: a sibling skill in the same parent folder, or a memory file in `~/.claude/projects/*/memory/`. If neither is found, warn.

## Output format

Always output a single JSON object to the user, then a short prose summary.

```json
{
  "path": "<input path>",
  "skills_checked": <n>,
  "fatal": [
    { "file": "...", "rule": "...", "detail": "..." }
  ],
  "warnings": [
    { "file": "...", "rule": "...", "detail": "..." }
  ],
  "verdict": "pass" | "warnings" | "fail"
}
```

After the JSON, write 1–2 sentences naming the verdict and the most important issue if any.

## Anti-patterns

- **Auto-fixing.** Skill-doctor reports only. Fixing is `skill-amplifier`'s job. Mixing them muddles the score signal.
- **Silent passes.** Always emit the JSON object, even when everything passes. Downstream skills parse it.
- **Subjective judgments.** Doctor checks structure and naming, not quality. Do not score "is this skill good?" — that's the rubric's job, scored by `skill-amplifier`.

## Examples

### Example 1 — healthy skill (verdict: pass)

Input: `~/.claude/skills/skill-doctor/` (validating itself).

Output:

```json
{
  "path": "~/.claude/skills/skill-doctor/",
  "skills_checked": 1,
  "fatal": [],
  "warnings": [],
  "verdict": "pass"
}
```

Followed by: "skill-doctor passes all structural checks."

### Example 2 — broken skill (verdict: fail)

Input: `~/.claude/skills/Bad_Skill/` — a folder named `Bad_Skill/` whose `SKILL.md` declares `name: Bad_Skill` (rule 5: not kebab-case; rule 6: doesn't match folder name either since kebab-case `bad-skill` ≠ `Bad_Skill`), with a stray `notes.txt` sitting beside the SKILL.md (rule 10).

Output:

```json
{
  "path": "~/.claude/skills/Bad_Skill/",
  "skills_checked": 1,
  "fatal": [
    { "file": "~/.claude/skills/Bad_Skill/SKILL.md", "rule": "5", "detail": "name 'Bad_Skill' must be lowercase kebab-case" }
  ],
  "warnings": [
    { "file": "~/.claude/skills/Bad_Skill/", "rule": "10", "detail": "unexpected file alongside SKILL.md: notes.txt" }
  ],
  "verdict": "fail"
}
```

Followed by: "Bad_Skill fails: name must be lowercase kebab-case. Also has a stray file in the folder root."

### Example 3 — warnings only (verdict: warnings)

Input: `~/.claude/skills/csv-export/SKILL.md` — frontmatter clean, naming clean, but the body is 62 lines with no "When NOT to use" or "Anti-patterns" section, and references `[[unknown-skill]]` that doesn't exist anywhere reachable.

Output:

```json
{
  "path": "~/.claude/skills/csv-export/SKILL.md",
  "skills_checked": 1,
  "fatal": [],
  "warnings": [
    { "file": "~/.claude/skills/csv-export/SKILL.md", "rule": "9", "detail": "body exceeds 50 lines but lacks 'When NOT to use' or 'Anti-patterns' section" },
    { "file": "~/.claude/skills/csv-export/SKILL.md", "rule": "12", "detail": "wikilink [[unknown-skill]] does not resolve to a sibling skill or memory file" }
  ],
  "verdict": "warnings"
}
```

Followed by: "csv-export passes naming and frontmatter but lacks anti-pattern guidance and has one unresolved wikilink."
