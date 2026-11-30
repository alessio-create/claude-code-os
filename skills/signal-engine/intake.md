# Intake

Ask in one message, grouped. Mark each answer REQUIRED/OPTIONAL as below. Fill `{{FIELDS}}` from these answers only; never invent a value.

## Business (REQUIRED)
- `{{BUSINESS}}` name, one line on what it sells, to whom. `{{OWNER}}` name + role (the sender voice).
- `{{LANGUAGE}}` and form of address (e.g. Italian, informal "tu"). `{{TONE}}` 3 words.
- `{{AUDIENCE}}` who receives the emails (e.g. "lawyers in one country", "past physio patients"), and what they care about.
- `{{CTA_URL}}` the one action (booking link, callback form). `{{SITE_URL}}`.
- `{{GOAL}}` measurable target (e.g. "10 calls booked in 8 weeks").
- `{{WORDS_NEVER}}` words/claims never to use (e.g. "colleague" when the sender is not in the profession; prices; health promises).

## News beats (REQUIRED)
- `{{BEAT_A}}` sector news topics (what changes in their field: rules, tools, research).
- `{{BEAT_B}}` market/business topics (money, demand, competitors, their profession's data). Must not overlap A.
- `{{BANNED_TOPICS}}` saturated or risky topics (may be empty).
- `{{SOURCES_PREFERRED}}` official/primary sources for the sector (prefer ones that publish dated items: regulators' press releases, official gazettes, journals), plus which trade outlets count as "reputable press".

## Email system (REQUIRED for routines 1-3)
- `{{ESP}}` (Brevo, Mailchimp, Resend...) and that its claude.ai connector is connected.
- `{{LIST_MAIN}}` list/audience ID of contacts with a lawful basis. How they consented.
- `{{LIST_HOT}}` list for hot contacts (create if missing). `{{SENDER_NAME}}`, `{{SENDER_EMAIL}}` (verified domain).
- `{{SEND_TIME}}` day/time per beat. `{{TEST_RECIPIENTS}}` for previews.
- `{{INTERNAL_DOMAINS}}` addresses to exclude (staff, tests).
- Approval: auto-schedule with a stop window, or human approval per issue? (Regulated sectors: approval.)

## Research layer (RECOMMENDED)
- `{{RESEARCH_STORE}}` writable store reachable by a claude.ai connector: Airtable base, or Postgres/Neon project. Empty = research layer off.
- Seeds for the topic map: the 10 questions customers ask most (sales calls, replies, FAQ), 3 competitors or publications the audience reads.
- Keyword tool available in session? (SEO MCP, Search Console, or none = web research only.) Used at install and every 3 months for search volumes, locally.
- `{{TRENDS_GEO}}` country code for Google Trends (e.g. IT). Needs the Apify connector on the routine account (≈$0.006 per result, one run a month).
- `{{HANDOFF_STATUS_URL}}` where the caller updates each hand-off's status (e.g. an Airtable form or grid view on the `handoffs` table). Without it, results stop at clicks and bookings.

## Hand-off (REQUIRED for routine 3)
- `{{HANDOFF_TO}}` who calls the hot list, and where they read it (Slack channel, email, sheet).
- `{{NOTIFY}}` where run reports go (Slack user/channel or email).

## LinkedIn matching (OPTIONAL, routine 4)
- `{{PROSPECT_DB}}` where the prospect list lives (Neon/Postgres project + table, Airtable, sheet) and its columns.
- `{{MATCH_MODE}}` `person` (rows are people: name + city/role) or `company` (rows are companies: find a decision maker there).
- `{{MATCH_QUERY}}` search terms: person mode = "{name} {profession} {city}"; company mode = role keywords (e.g. HR OR "people operations" OR owner OR CEO) in `{{ROLE_PREFERENCE}}` order.
- `{{ICP_FILTER}}` which rows are worth it (size, sector, area). 8,000 rows at 20/day is 400 working days: filter first.
- `{{LEMLIST_CAMPAIGN}}` campaign ID, created in DRAFT by the owner, sequence written by a human, privacy notice linked.
- `{{DAILY_CAP}}` = what the sending LinkedIn account can work (≈20 invites/day per account), not the list size.
- `{{PRIORITY_ORDER}}` (cities, sectors, size).

## Template field list (derive, then confirm)
| Field | Where it comes from |
|---|---|
| `{{FORM_OF_ADDRESS}}`, `{{TIMEZONE}}` | Business answers (e.g. informal, Europe/Rome) |
| `{{BEAT_NAME}}`, `{{COMPOSE_DAY}}` | Short label per beat; compose the day before `{{SEND_TIME}}` |
| `{{APPROVAL_MODE}}` | `auto` (scheduled, stop window) or `human` (draft); regulated sectors = `human` |
| `{{SIGNAL_DAYS}}`, `{{REPORT_DAY}}` | Default: the morning after each send; full report on the first one of the week |
| `{{LIST_HOT}}` | A list, or a tag/segment if the ESP bills per list (Mailchimp: tag) |
| `{{ROUTE_BY}}` | Optional field to split the hand-off (clinic, office, city) |
| `{{DIGEST_TIME}}`, `{{EXTRA_FIELDS}}` | Matching digest time; Lemlist fields beyond name + LinkedIn (companyName, jobTitle, city) |
| `{{LEMLIST_SNIPER}}` | Optional warm Lemlist campaign for hot contacts; empty = skip that step |
