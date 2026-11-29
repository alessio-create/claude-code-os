---
name: pre-call-dossier
description: Use when preparing to speak with a prospect or client. Researches a company's or professional's digital presence before a discovery, sales or intro call and turns it into a call plan. Triggers include "I have a call with", "prep the call", "research this prospect", "dossier", "what do we know about this client", or a prospect name that appears in the calendar.
---

# Pre-call dossier

## Overview

Build a verified picture of a prospect's digital presence, then turn it into a call plan the user can read on a second screen while talking.

**Core principle: every absence you claim is a landmine.** The prospect knows their own website. One wrong "you don't have X" and the call is over, because from that moment everything else the user says gets discounted too.

This skill exists because of four real errors made on one live prospect when researching without it:

| Claimed | Reality | Why it happened |
|---|---|---|
| "They have no website" | The obvious domain for the firm existed | A directory listed no website and search did not surface it. Nobody tried the obvious domain. |
| "No reviews on the site" | Four Google reviews in a widget | The widget renders in JavaScript. Only the fetched text was read. |
| "Phone only, no other contact" | A WhatsApp plugin was active | Same JavaScript blindness. |
| "Their home page counters show zero" | The counters animate up from zero | The page was fetched before the animation ran. Caught in time, barely. |

All four are the same mistake: **stating an absence after looking once.**

## Step 0: load context first

Before researching, load what already exists so the dossier lands inside the user's current offer instead of reinventing it:

- The user's memory and `CLAUDE.md`: offer tiers, pricing, active deadlines, past clients usable as proof.
- Any notes the user already keeps on this prospect (CRM record, wiki page, earlier emails).
- The calendar booking, if a calendar tool is connected: it carries the exact company name, the attendee's email domain and any notes they typed when booking. The email domain is often a different domain from the one they actually use.

## The Iron Rule

**Presence needs one source. Absence needs two, one of which must be a direct check.**

- "They have X": one credible source is enough.
- "They don't have X": you must have tried the direct check AND a second method. If you cannot complete both, it is not an absence, it is **"to verify"**, and it goes in the dossier under that label.

**No exceptions:**

- Not when a directory field says "not provided".
- Not when search returns nothing. Search not finding it is not evidence it does not exist.
- Not when there is little time before the call. A wrong absence costs the deal; a missing line costs nothing.
- Not for "it's obviously not there".

**Never hand the user a claim you have not verified as if it were verified.** Label it, and tell them to check it on screen before they say it out loud.

**This applies to the user too.** When they assert something about a prospect and ask you to confirm it, verify it before agreeing. In testing, two of three things the user asserted were false, and confirming them would have sent them into the call telling a professional he had no website while he had three. Say plainly which claims did not hold, give the URL so they can see it in three seconds, and do not soften it. A compliant confirmation is worse than no answer.

**A contact channel is never absent because two pages lack it.** Chat widgets, WhatsApp buttons and booking forms often live only on a landing page or a second-language site. Before writing that a channel does not exist, you must have inventoried the prospect's other properties (playbook block 2) and checked those too.

## The rendered vs raw trap

Fetched page text and raw HTML each hide different things. Modern sites load reviews, chat widgets, booking forms, blog posts and counters after the page arrives.

Anything that looks missing must be checked in the raw HTML for the plugin or widget that would provide it, before you call it missing. The commands are in `references/verification-playbook.md`.

## The pipeline

Run the playbook in `references/verification-playbook.md`. It covers, in order: identity and legal entity, the real domain (including guessing it), the site's technical state, its structure and page inventory, what they already tried to build, reviews, contact paths, social channels, and the competitive query.

Two rules shape the whole pipeline:

1. **Find the competitive query.** The single most persuasive artifact in the dossier is a search where the prospect loses to a named competitor for a service they actually sell. Look for it deliberately: take the service they say they do, add their city, and see who wins and why.
2. **Look for what they already tried to build.** Bolted-on modules, half-finished sections and duplicated pages tell you what they wanted and where their tool gave up. That is the sale.

## When there is no time

Time pressure does not relax the Iron Rule, it shrinks the scope. Under a ten-minute deadline the rule holds, but the research goes shallow in a predictable order, and the first thing sacrificed is the most valuable one. Decide the cuts deliberately instead of letting them happen.

**Never cut, in this order:**

1. Identity confirmation. Cross-match the phone number or email from the booking against what the site shows. Never confirm by name alone: namesakes are common and cost the whole call.
2. The domain sweep, including guessing and sibling properties. This is the step that flips wrong conclusions into right ones.
3. The competitive query, done properly: who ranks and **why**. Half of it is worth nothing. It is the most persuasive artifact in the dossier and the first thing that gets truncated, so protect it explicitly.

**Cut first, in this order:** legal-entity and founding-year detail, follower counts, advertising history, blog quality, page weight.

**Say what you cut.** End a rushed dossier with the list of blocks not run. A short dossier that names its gaps is usable; a short dossier that looks complete is dangerous.

## Output contract

Produce a **document divided into sections**, not slides, that the user can read while talking. Sections in this order:

1. **In short**: the read in three paragraphs. What they are, what the real problem is, what the conversation therefore is.
2. **Who they are**: history, size, positioning, market.
3. **What I verified**: the evidence, each block tagged `verified` or `to verify`.
4. **Where they are strong**: always present, always before the problems.
5. **Where it breaks**: the concrete failures.
6. **The read**: what they actually need, and the line that reframes it.
7. **Agenda**: timed blocks for the call.
8. **The questions**: numbered, each with a one-line note on why it is asked and what its answer decides.
9. **What to show**: which existing work to demo, and the line that ties the demo to their situation.
10. **How to close**: the close, with no price given verbally.
11. **What not to say**: the specific traps for this prospect.

Every line the user would say out loud goes in a blockquote, written as they would say it, ready to read.

Details and the voice rules for those lines are in `references/dossier-template.md`.

### After the dossier: save what you verified

A dossier that only exists as a document has to be researched again from scratch the day the prospect says yes. If the user keeps client records (a CRM, a wiki, a notes folder), write the verified findings there too.

1. **Save nothing tagged `to verify`.** In the dossier that label is a warning the user reads; in a record it disappears, and in six months the line gets read as a fact.
2. **Look for an existing record first and add to it.** Creating a second record next to the real one splits the client's history in two.
3. **Never overwrite what was written by hand.** Add your block; leave the user's notes and open questions as they are.

## Rationalization table

| Excuse | Reality |
|---|---|
| "The directory says no website, that's a source" | A directory field is what someone typed once. Try the domain. |
| "I searched and found nothing" | Absence of evidence in one search engine is not evidence of absence. |
| "The fetched text didn't show reviews" | Reviews load in JavaScript almost everywhere. Grep the raw HTML. |
| "The call is in 20 minutes" | Then deliver fewer claims, not faster unverified ones. |
| "It's a small detail, they won't check" | It is their own website. They check. |
| "I'll flag it as probably missing" | "Probably missing" gets read aloud as "missing". Label it `to verify` or drop it. |
| "The numbers I found are a great hook" | Never quote a prospect's balance sheet at them. It reads as surveillance. |

## Red flags

Stop and re-verify if you are about to write:

- "They don't have", "there is no", "missing", "none" about anything on a website you checked once
- A statistic from a page you fetched but did not read in a browser
- The prospect's revenue, profit or headcount inside a line the user would say out loud
- A criticism of the person who built their site, rather than of the tool
- A promise about search positions or results

## Common mistakes

- **Opening the dossier with problems.** Section 4 exists before section 5 for a reason: a structured company that hears its faults first stops listening.
- **Slides instead of a document.** The user needs sections they can scan while someone is talking to them.
- **Attacking the incumbent supplier.** Contrast the model, never the person. "That tool runs out of road" offends nobody.
- **Writing agency language.** "Social proof", "assets", "positioning" do not survive contact with a client. Plain words only.
- **One dossier for two prospects.** One document per prospect, always.
