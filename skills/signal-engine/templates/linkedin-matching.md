# Template: LinkedIn matching → Lemlist (optional)

Only for prospect data the business did not collect itself (registries, scraped lists). That data is NEVER emailed or phoned; LinkedIn via a human-launched Lemlist campaign only.

Setup once in {{PROSPECT_DB}}: a `matches` table (row_id, full_name, role, company, linkedin_url, matched_at) and an `attempts` table (row_id, attempted_at, outcome: matched | not_found). Timeouts/errors are NOT written to `attempts`.

---

ROUTINE: {{BUSINESS}} — daily LinkedIn matching (digest by {{DIGEST_TIME}}).

CONTEXT: {{BUSINESS}} contacts these prospects ONLY on LinkedIn, through Lemlist campaign {{LEMLIST_CAMPAIGN}}, which is in DRAFT and launched only by a human. You build the pool. You contact nobody.

1. LOAD BACKLOG CHECK: if the campaign already holds more than 2 x {{DAILY_CAP}} leads not yet contacted, load nobody today; report "backlog N: campaign not launched yet?" and stop. (Expected while the campaign waits in DRAFT: matching resumes once a human launches it.)
2. BATCH: from {{PROSPECT_DB}} select {{DAILY_CAP}} rows matching {{ICP_FILTER}}, not in `matches` and not in `attempts`, ordered by {{PRIORITY_ORDER}}.
3. SEARCH each row with the Apify connector, public search results only (never tools that need a LinkedIn login or cookies), max 5 results:
   - person mode: "{first} {last}" {{MATCH_QUERY}} site:linkedin.com/in
   - company mode: site:linkedin.com/in "{company name without legal suffix}" ({{MATCH_QUERY}})
4. VERIFY (in doubt: no match):
   - person mode: URL is linkedin.com/in/ AND the result title contains both first and last name (case/accents normalised); clearly different profession = no match.
   - company mode: URL is linkedin.com/in/ AND title/snippet shows the company as CURRENT employer (generic one-word names also need the city) AND a role from {{MATCH_QUERY}}. ONE person per company, in {{ROLE_PREFERENCE}} order; former employees = no match.
5. OUTCOME per row:
   - match → insert into `matches` and `attempts` (matched)
   - clean result, no match → insert into `attempts` (not_found)
   - timeout / error / empty response → retry once at the end of the batch; still failing → write NOTHING (the row comes back tomorrow) and count it as "retry"
   Verify the writes with a count for today.
6. LOAD: matches from the last 3 days → Lemlist {{LEMLIST_CAMPAIGN}} with firstName, lastName, linkedinUrl{{EXTRA_FIELDS}}. Never email or phone fields. Already present = skipped, normal. Never change campaign state.
7. DIGEST to {{NOTIFY}}, ALWAYS: "X matches / Y checked / Z retry", the matches (name · company/city · link), "Loaded: A (B already there)", total pool, errors. If Lemlist refuses the sign-in: "Lemlist needs a new login in claude.ai connector settings" and the matches stay in the DB for the next run.

GUARDRAILS: contact nobody; write only to `matches` and `attempts`; never DELETE/UPDATE the prospect table; max {{DAILY_CAP}} rows per run.
