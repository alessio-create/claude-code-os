---
name: brief-to-proposal
description: Use when a client or prospect sends a brief or RFP, or asks for a custom proposal for marketing infrastructure, an acquisition system, campaigns, CRM, SEO or funnel work, and the user wants the full analysis plus the client-facing proposal deck. Triggers include "detailed analysis", "custom proposal", "brief", "request for proposal", or a shared PDF brief.
---

# Brief to proposal

## Overview

Verified facts first, strategy second, price last. Every number in the deliverable is either pulled from a tool today or labelled "estimate".

Two outputs: a long analysis (the complete, internal version) and a deck (what the client actually receives). The deck is the source of truth for price and deliverables.

## Phase 0: context (no research yet)

1. Read the brief fully. Extract fixed dates, vetoes ("the website stays as it is"), budget hints, what the client already has, and every explicit question they ask. Each question must get an answer in the deliverable.
2. Check what the user already knows about this client: memory, notes, CRM, earlier deliverables, relationship context. If the `pre-call-dossier` skill was run on them, start from its verified findings.
3. Check which research tools are connected and whether they have credit: an SEO data tool, the ad platforms, an analytics or search-console account. A missing tool changes the plan now, not halfway through.

## Phase 1: research, three parallel agents

Run these three at the same time, each with its own brief. Save each result to a scratch file as it arrives.

| Agent | What it uses | What it must return |
|---|---|---|
| Search (SEO and paid search) | An SEO data tool: domain overview, ranked keywords, backlinks, keyword research and metrics for the client's country (per funnel or seed list from the brief), live search results for 8-10 keywords, search competitors, a site audit of the client's site and any platform they sell on | Volume, difficulty, cost per click and trend per keyword; clusters; who owns the results, by type; audit issues; credits spent; which tools failed |
| Paid competitors | The platform's public ad library, read through a tool that renders it (a plain page fetch usually cannot); web search for organic competitors | Per advertiser: type, offer, literal quotes from the copy, format, start date, landing page; public prices; hooks that repeat; "where there is room" |
| Tech and tracking | `curl`, page fetches and DNS lookups: CMS and host, tag manager and analytics and pixel IDs, consent mode, conversion events, forms and thank-you pages, sitemap, titles, headings, structured data, mail records (MX, SPF, DKIM, DMARC), social presence | Literal evidence per finding, each marked verified or not accessible |

Meanwhile, in the main session: a live check of any account the client has connected (ad account, pixel or dataset activity, email lists, search console). This is where the real blockers hide.

## Phase 2: the analysis (long document, in the client's language)

Sections, in this order, all required:

1. **Summary**: 4 KPI cards from verified data, a "the thesis" callout, and direct answers to the client's explicit questions (cost per lead, minimum budget, time to steady state), labelled as estimates.
2. **What exists today**: a table of Area / Status / What we found (evidence) / What it means.
3. **The market in numbers**: one keyword table per funnel (volume, difficulty, cost per click, the read), plus "what the data does not show".
4. **Competitors**: a paid table with literal quotes; an organic table with public prices; "patterns that repeat" and "where there is room".
5. **Strategy**: the ladder (organic → lead magnet → middle step → assessment or offer → call), with retargeting layers and exclusions.
6. **Architecture**: CRM, tracking and attribution including owned channels (UTM, event QR codes, a partner field), landing pages, platform integrations, nurturing, privacy.
7. **Channels**: each channel with an opinion (volumes, tools to use or avoid, limits); search expectations at 3, 6 and 12 months.
8. **Budget and thresholds**: cost per click and per lead by channel and step, the split for months 1 to 3, the thresholds to stop or scale, two media configurations (starting / with add-ons). Media budget is the client's spend, not your fee.
9. **Timeline**: dated phases anchored on the client's fixed dates, each with "from the client by <date>". Phase 0 starts the first working day after the proposal date: the research is already done, do not add research time. Give the client's fixed date at least 3 days of slack, and add a "frankly, on timing" callout naming the one dependency that would move it (usually account access). If the fixed date cannot be met even with the base scope, say so in the internal note and in section 10. Never shift the date silently.
10. **What I would do differently**: 4 to 6 honest points where the brief and the data disagree.
11. **The price**: the SAME single closed price as the deck, add-ons listed without a price, "what it includes / what stays out", minimum term. The long document may carry an internal pricing rationale for the user, never a second plan.
12. **What we need from the client**, by date.

At the top: a clearly marked internal note for the user (prices to validate, capacity needed, tools that could not be verified, relationship sensitivities). At the bottom: a sources line.

Copy rules: concrete deliverables over benefit language; numbers only from tools, or labelled as estimates.

## Phase 2b: the proposal deck (what the client receives)

15 to 20 slides, built in the user's own brand, not the client's. This arc (authority → numbers → problem → solution → offer → close):

Cover · The starting point (their brief, their fixed dates) · What exists today (4 KPIs) · Audit by area · Market, funnel A · Market, funnel B, and the thesis · Competitors (literal ad quotes) · Where there is room · The ladder · Retargeting in layers · **Deliverables, funnel by funnel** · Channels · Media budget and thresholds · Timeline · What I would do differently · **The price** · What we need from you · Next step.

**Pricing rules on the deck** (defaults that worked; change them if the user's commercial policy differs):

- **One price, closed.** A one-off setup fee for the first month plus a flat monthly fee from month 2. Never two plans, never a price range on the deck.
- **Everything beyond the base is an add-on without a price**, listed by funnel, "to be switched on from the first month's numbers, quoted separately".
- **Deliverables written funnel by funnel**, each line marked "Included" or "Add-on". The base uses what the client already has.
- **Third-party costs stay visible and separate**: media budget, tool licences in the client's name.
- **The internal note never goes on the deck.**

**Before sending**: render the 3 or 4 densest slides as images and look at them (text running into the footer is the usual bug). Then export the deck to PDF. When the user changes price or deliverables, patch the deck first, then the long document, then your notes, and say in the report if any of the three still lags.

## Phase 3: close

- Hand over both documents and the PDF.
- Save what the analysis **verified** where the user keeps client records, so the work is not repeated the day the client says yes. Leave out what you could not verify, add to the existing record instead of creating a second one, and never overwrite hand-written notes.
- **Prices and commercial terms never go in the client record.** They live on the deck. A second copy is a second price waiting to disagree with the first.
- Report to the user: the links, the findings in 5 bullets, and the decisions that are theirs.

## Common mistakes

- Proposing without search data, or with "audit the site" as a step in the plan. Run the tools, do not plan to run them.
- Quoting competitor ads from memory. Only literal copy read from the ad library.
- Two plans or a price range. The client sees one closed price; alternatives are unpriced add-ons.
- Skipping the live pixel and DNS check. It is where the real blockers hide: a dead pixel, mail that is not authenticated.
- Answering only the brief's headline. Every explicit question in the brief gets a numbered answer.
