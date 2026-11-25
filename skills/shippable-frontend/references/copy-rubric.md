# Copy Rubric

The 12 source prompts have **zero** guidance on copy. This file fills that gap. It blends the user's content-style preferences (`memory/feedback-content-style.md`) with conversion-copywriting fundamentals (Joanna Wiebe / Copyhackers, Harry Dry / Marketing Examples).

## The principle

Write copy that sounds like a person who knows the customer better than the customer knows themselves. Concrete > abstract. Specific > generic. Verbs > nouns. You > we.

## Forbidden phrases

Never use these — they signal "AI-built marketing site" instantly.

### Buzzwords (per user's content style + spec-derived additions)
- `game changer` / `game-changing`
- `seamless` / `seamlessly`
- `powerful` / `powerful yet simple`
- `cutting-edge`
- `leverage` (as verb)
- `unlock the power of`
- `robust`
- `revolutionary`
- `innovative`
- `next-generation`
- `world-class`
- `enterprise-grade`
- `intuitive` *(added from skillforge spec)*
- `modern` *(added — every AI site claims to be modern)*
- `professional` *(added — empty signaller)*
- `effortless` *(added — same vibe as seamless)*
- `lightning-fast` *(added — performance brag with no number)*
- `workspace` *as a noun* *(added — overused, vague)*

### Landing-page clichés
- `Get Started Free` (use a specific verb)
- `Powered by AI` (the reader assumes; saying it admits it's the headline)
- `Transform your X`
- `Built for X` without saying what for
- `The future of X`
- `Trusted by N+ users` without naming any
- `Easy to use` (show, don't tell)
- `Welcome to X` as a headline
- `Learn More` as a CTA
- `Coming soon...` (trailing ellipsis ever)
- Triple-pattern openers: `No X. No Y. No Z.` (overused since 2023)

### Self-congratulation
- `Industry-leading`
- `Best-in-class`
- `Award-winning`
- `Trusted by Fortune 500` (unless named)
- `Voted #1`
- Any phrase that ends in `…by experts` / `…by professionals`

## Headline formulas that work

Pick one. Adapt to the product. Test against the "concrete check": could a competitor write the same headline? If yes, rewrite.

### 1. Specific outcome + concrete unit
- `Generate 50 blog posts in an afternoon`
- `Cut your AWS bill by 40% in one PR`
- `Ship to staging in 90 seconds`

### 2. Named pain + relief
- `Stop drowning in Slack threads`
- `No more 11pm "is staging down?" pings`
- `Quit copying CSS values into Figma`

### 3. Concrete dollar/number anchor
- `$0 → $10k MRR templates`
- `From 0 to 1,000 users without ads`
- `40-line schema, full type safety`

### 4. Borrowed authority (with proof)
- `The stack behind Linear, Vercel, Notion`
- `What Stripe uses for their docs`
- `Why Cloudflare ships every 6 hours`

### 5. Anti-positioning
- `Like Notion, but for engineers`
- `The opposite of Zapier`
- `Slack for people who hate Slack`

## Subhead formula

≤25 words. Says what the headline doesn't. Either:
- **Proof:** the mechanism that makes the promise real ("Powered by X technique used by Y")
- **Expansion:** the second-most important promise ("…in your existing editor, no migration")
- **Specifics:** who exactly ("For B2B founders past $1M ARR")

Never restate the headline. Never use it for filler.

## CTA rules

1. **Verb-led, ≤3 words.** "See the demo" > "Learn More about our demo". "Start free" > "Sign up now to get started today".
2. **Specific about what happens next.** "Book a 20-min call" > "Contact Us". "See pricing" > "Explore". The user should know what they're agreeing to.
3. **Second person, not first.** "Your dashboard" > "My dashboard". "Get your invite" > "Get my invite".
4. **No trailing ellipsis ever.** "Coming soon" not "Coming soon...".
5. **Primary + secondary, never three.** One bold CTA, one quiet alt link ("or read the docs →"). Three competing CTAs = decision paralysis.
6. **Match the verb to the friction.** Low-friction action gets a confident verb ("Start", "Try"). High-friction gets a softer verb ("See", "Explore", "Learn the approach"). Don't promise "Start free" if it's actually "Book a sales call".

## Microcopy ladder

The hero in 5 stacked elements. Each does one job. None repeat.

| # | Element | Length | Job | Example |
|---|---|---|---|---|
| 1 | Eyebrow | 2–5 words | Position / category / who-for | `For solo founders` |
| 2 | Headline | ≤10 words | The promise — concrete | `Ship landing pages in an afternoon` |
| 3 | Subhead | ≤25 words | The proof or specifics | `An AI-assisted stack that mirrors what v0 and Lovable do, in your repo.` |
| 4 | Primary CTA | ≤3 words | The action | `See the demo` |
| 5 | Trust line | ≤15 words | Named, concrete proof | `Built with the same prompts powering v0, Lovable, Same.dev` |

Trust line rules:
- Always name names. "Used by teams at Linear, Vercel, Notion" beats "Trusted by 10,000+ users".
- Never use logos without permission.
- A specific number with a source beats a round number alone. "2,847 paid users" > "10,000+ users".

## Quality checks before declaring copy done

- [ ] No forbidden phrases (run a literal grep through the JSX).
- [ ] **Swap test passes** — replace your product name with a competitor's ("Linear", "Notion", "OpenAI Playground"). The page must read incoherently or need copy changes. If a competitor name drops in unchanged, the copy is generic. *(Source: skillforge tooled-metal spec, §7.5.)*
- [ ] Headline is testable — could you write it the opposite and have it still make sense? If yes, rewrite to a position only your product can defensibly claim.
- [ ] Subhead says something the headline doesn't.
- [ ] CTA verb matches the friction of the action.
- [ ] Trust line names names (or is absent — never use generic).
- [ ] Read every sentence out loud. If you'd never say it to a peer over coffee, rewrite.

### The swap test, expanded

The swap test is the single sharpest verification. Run it explicitly:

1. Pick 3 plausible competitor names in your category.
2. Mentally substitute each into the eyebrow, headline, subhead, CTA, and trust line.
3. For each substitution: does the page still make sense?
   - **Yes, fully** → copy is generic. Rewrite anchored to something only your product can defensibly claim.
   - **Partially** → highlight the specific phrases that survive substitution; rewrite those.
   - **No, it reads as wrong** → copy is doing its job.

A swap-test-passing headline names a position, mechanism, or outcome only your product can stand behind. "Modern AI dashboard" fails (anyone). "Compose Claude Code skills as nodes you can drag" passes (specific tech, specific verb, specific format).

## How to apply during build

1. After the brief, before writing JSX, draft the **5-element microcopy ladder** as plain text in a comment block at the top of the component.
2. Run the forbidden-phrases grep on that draft.
3. Once the ladder passes, only then render it as JSX.
4. Include the draft in the final report so the user can edit copy without re-reading code.
