---
name: signal-engine
description: Use when setting up an automated nurture and outreach engine for any business - weekly news-based value emails to an existing list, detecting who is interested from clicks, replies or bookings, handing hot contacts to a human to call, or matching a prospect list to LinkedIn profiles for Lemlist. Triggers - "signal engine", "nurture engine", "reactivation", "LinkedIn matching", "copy the engine for".
---

# Signal Engine

## Overview
A weekly loop that turns a dormant list into conversations: **useful news → measurable action → human follow-up**. Built and run on a real list of professionals; every rule here cost a real failure. The skill only needs facts about the business; the engine is the same everywhere.

Four parts, each a Claude cloud routine:

| # | Routine | Cadence | Template |
|---|---|---|---|
| 1 | Value email A (sector news) | weekly | `templates/content-email.md` |
| 2 | Value email B (market/business news) - only for professional (B2B) audiences | weekly, different day | `templates/content-email.md` |
| 3 | Signals + hand-off + weekly report | 2x/week | `templates/signals-handoff.md` |
| 4 | LinkedIn matching → Lemlist (optional) | weekdays | `templates/linkedin-matching.md` |
| 5 | Topic map refresh (with the research layer) | monthly | `templates/topic-research.md` |

**Research layer (recommended):** topics come from measured demand and this list's own clicks, not taste. Topic map at install, trend score /12 per news item, 2 proven + 1 test topic per email (test topic in a random position), clicks and clients per topic fed back. Trends from Google Trends via the Apify connector (monthly, cloud); search volumes from a keyword tool every 3 months (local). Method and store: `research.md`.

**One engine per funnel.** A business with two buyers (e.g. patients and companies) gets two engines, each with its own audience, CTA and goal. Consumer audiences: one email a week, never two.

## Process
1. **Intake.** Ask the questions in `intake.md`, grouped, in one go. Check what you already know (notes, CRM, site) first. No answer for a required field = that part is not built.
2. **Compliance gate.** Apply the hard rules below and `compliance.md` for the business's sector.
3. **Topic research** (if the research layer is on): build the topic map in session following `research.md` §1, with the best tools available (keyword tool, web). Show it to the user before any email is written.
4. **Connector check.** Before filling anything, prove each connector can do its job (`deploy.md` → Check). A capability that is missing changes the design, not the prompt.
5. **Fill the templates.** Replace every `{{FIELD}}` (field list at the end of `intake.md`); leave none. Show the filled prompts to the user.
6. **Deploy** following `deploy.md` exactly: created DISABLED, one test run, run log read, then enabled only on the user's word. A dormant list starts with its most recent segment.
7. **Register** what was built (routine IDs, lists, campaign, owner, account) where the user keeps business facts (notes, wiki, CRM).

## Hard rules
| Rule | Why |
|---|---|
| Email only contacts who gave the business their address (clients, leads, subscribers) with a lawful basis. Scraped or registry data: never email, never phone. LinkedIn matching only. | A complaint about a cold email stopped a whole outreach campaign. |
| Signal = click, reply, booking. Never opens. | Pixel tracking is blocked or inflated: on the list this was built on, opens never registered reliably. |
| Unsubscribed/blacklisted and internal addresses are filtered BEFORE any hand-off or list add. | An unsubscribed contact was re-added to a sales campaign. |
| A failed or timed-out lookup is "retry", never "not found". | Timeouts written as attempts lost half the daily batch for good. |
| Lemlist campaigns are created in DRAFT; only a human launches; routines add leads, never change campaign state. | Outreach is the owner's call. |
| Routines never send outreach or 1:1 messages; humans call/write the hot list. | |
| Every routine reports every run, including "nothing today" and "connector X needs a new login". Silence = broken. | Connector logouts went unseen for weeks behind "succeeded". |

## Common mistakes
- One long news item or an essay instead of the 3-item roundup: on the same list the roundup clearly outperformed essays.
- Same topic every week: keep a banned-topic list and a recent-topics check.
- Trusting `last_run: SUCCEEDED`: read the run log (`deploy.md`).
- curl, webhooks or API tokens in a prompt: cloud egress blocks most hosts and prompts are copied into logs. MCP connectors only.
