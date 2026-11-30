# Deploy as Claude cloud routines

Use the `schedule` skill / RemoteTrigger tool. One routine per filled template. Routines run on the claude.ai account that owns the connectors: decide with the user whether it is the agency's or the client's, and write it down.

## Check (before filling templates)
In a session with the same connectors, prove each capability on real data:
- ESP: list campaigns; read WHO clicked one past campaign (per-recipient clicks or clickers export); read unsubscribe/blacklist status of one contact; find the hot list/tag.
- Reply-to of the sender = the inbox the mail connector reads.
- Lemlist (if used): add one test lead with only a LinkedIn URL to a test campaign, then remove it in the UI.
- Prospect DB: one SELECT on the table.
- Research store: create the four tables (`research.md` → Store), write and delete one test row in each. Make the caller's status view for `handoffs` and open it as the caller would.
- Apify (topic refresh): one run of `apify/google-trends-scraper` on 2 head terms with {{TRENDS_GEO}}; check the output has interest over time, not "not enough data" for every term.
A failing capability changes the design (e.g. no per-recipient clicks = signals from replies and bookings only). Note the exact connector names (`mcp__<Name>`) shown after connecting.

## Create
- `enabled: false` on create. Never create enabled.
- Attach only the connectors the template uses, and list EACH one in `session_context.allowed_tools` as `mcp__<ConnectorName>` spelled exactly as in its `mcp_connections` entry (hyphen vs underscore). Attached but not allowed = the run silently does nothing.
- Built-in tools: `Bash, Read, Write, WebSearch, WebFetch` (+ `Glob, Grep` if a repo is attached).
- No curl, webhooks, RSS fetches or API tokens in prompts: the cloud egress proxy blocks most hosts (403) and prompts are copied into every run log. If a needed service has no connector, it runs locally (Task Scheduler) instead.
- Crons are UTC. Convert {{SEND_TIME}} from the business timezone, and note the two daylight-saving dates when every cron must shift by one hour.
- Dormant list (most contacts inactive 6+ months): first 2 issues go only to the most recent segment; full list after 2 GREEN reports.

## Update
`update` with `job_config` replaces it wholesale: always `get` first and send the full `job_config` (environment_id + events + session_context) with only the intended change. Toggling `enabled` alone is safe.

## Verify (before enabling)
1. `run` once (content routine: with APPROVAL_MODE human so nothing goes out).
2. `list_runs` then `get_run_log` on that run. Pass only if the log shows the real work: connector calls returned data, campaign/draft created, report delivered. A run under ~30 seconds is a red flag.
3. Fix, re-run, re-read. Then enable on the user's explicit go.

## Keep healthy
`last_run: SUCCEEDED` only means the session ended. Weekly: `list_runs` for each routine (durations) and read the log of any run that got much shorter or mentions "refused", "403", "not authorized". Connectors (Brevo, Lemlist...) log out silently; only the user can sign back in.
