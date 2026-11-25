# Interview Templates

Question pool for `skill-builder` Phase 2 (INTERVIEW). Pick 3–5 based on what Phase 1 left open. Skip anything the request already answered.

The questions below were derived from building and running real skills — the surface-branch, reference-capture and uses-log questions in particular came out of `shippable-frontend`. Ask the ones that fit; the headings are a menu, not a taxonomy to satisfy.

Use `AskUserQuestion` with multi-choice options whenever possible. Only fall back to open-ended when the choice space is genuinely open.

## Always — at least one trigger-clarity question

1. **When exactly should this skill fire?**
   - Right after a specific user phrase (e.g., "make a skill for X")
   - When working in a specific file type / folder
   - Before a specific tool is called
   - On request only (user types its name)

2. **What should it NOT do?** (open-ended)

## If the skill produces something (copy, code, design, content)

3. **Does this skill need to detect surface type and branch?**
   - Yes: app surface / marketing / docs each get different rules
   - Yes: one branch only (e.g., always marketing)
   - No: surface-agnostic

4. **What domain rubric should be drafted before the build?**
   - Copy ladder (headlines, sub, CTAs)
   - Content outline (sections, hierarchy)
   - Brand vector (tone, palette, motion)
   - Multiple — combine

5. **What goes into the uses-log entry?** (open-ended — usually includes request summary + files written + self-check result + learnings)

6. **How should references be captured?**
   - Site URL → WebFetch
   - Screenshot → Playwright capture
   - Stated metaphor → use as-is
   - Spec doc → read

7. **What self-check categories apply?**
   - Visual / Copy / Accessibility / Hygiene
   - Custom: <other>

## If the skill checks or lints something

8. **What's the JSON output schema?** (open-ended)

9. **Which checks are fatal vs warning?** (open-ended — usually: structure fatal, style warning)

10. **Does it pre-run inside any other skill?**
    - Yes — name which skill
    - No

11. **What's the input type?**
    - A single file path
    - A folder of files
    - A pattern / glob
    - Both file and folder accepted

## If the skill changes something iteratively

12. **What's the measurable quantity that ratchets?**
    - A weighted score from a rubric
    - Line count / file size
    - Number of failed tests / lint errors
    - A custom metric — <name it>

13. **Default cycle budget and max?**
    - 5 default / 10 max
    - 3 default / 5 max
    - 10 default / 20 max
    - Other

14. **What triggers a revert?**
    - Score did not strictly improve
    - Score dropped below a threshold
    - Edit touched a forbidden region
    - Combination

15. **Which validator runs as the pre-check?**
    - skill-doctor
    - A different validator — name it
    - None (skip pre-check)

## If the skill researches or runs in phases

16. **How many phases?**
    - 3
    - 5
    - 7+
    - Variable — depends on answers

17. **What's the terminal state?**
    - Writes a spec file to a known path
    - Invokes another skill (name it)
    - Returns a verdict / decision to the user
    - Combination

18. **What's the hard stop for any internal loop?**
    - 3 iterations
    - 5 iterations
    - User-extendable
    - No internal loop

19. **Where are the gates between phases?**
    - After every phase (user-in-the-loop heavy)
    - Only at major decisions (research start, draft confirm)
    - End only (just before terminal state)

## Knowledge-gap detection prompts

Use these phrases to recognize a Phase 3 (RESEARCH) trigger inside Phase 2 answers:

- "I'm not sure what the current best practice is for…"
- "Look up what other people are doing for…"
- "Based on recent research in…"
- Specific technology / standard / regulation the model lacks recent data on.
- A year ≥ 2025 in a fast-moving domain (LLM tooling, web frameworks, SEO).

If any of these patterns appear, propose invoking the autoresearch sub-routine before Phase 4 drafting.
