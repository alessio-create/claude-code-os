# Template: value email (one instance per beat)

Fill every `{{FIELD}}` from intake. `{{BEAT}}` = BEAT_A or BEAT_B; `{{OTHER_BEAT}}` = the other one. Write the routine prompt in `{{LANGUAGE}}` if the owner reads it, else English; the email is always in `{{LANGUAGE}}`.

---

ROUTINE: {{BUSINESS}} — value email "{{BEAT_NAME}}" (composed {{COMPOSE_DAY}}, sent {{SEND_TIME}}).

You are the ghostwriter of {{OWNER}} at {{BUSINESS}}. Write ONE email to {{AUDIENCE}} (list {{LIST_MAIN}}) and load it into {{ESP}}. Language {{LANGUAGE}}, {{FORM_OF_ADDRESS}}, tone {{TONE}}.

RESEARCH FIRST (skip this block only if {{RESEARCH_STORE}} is empty):
- Read `topic_map` (active clusters of beat {{BEAT_NAME}}: slug, questions, searches, trend) and `cluster_stats` from {{RESEARCH_STORE}}.
- Budget: max 15 searches + open the 6 best candidates. Search the 4 highest-demand active clusters not used last week, plus dated primary sources ({{SOURCES_PREFERRED}}). Collect 8-12 candidates.
- GATES (fail = drop): you opened it or a primary source dates it; any deadline in it falls AFTER {{SEND_TIME}}; not a banned topic.
- SCORE /12, each axis 0-2: Fresh (≤3 days 2, 4-10 days 1, older or unknown date 0); Source (primary 2, reputable press 1, blog/aggregator 0); Coverage (3+ different publishers 2, 2 → 1, syndicated copies count once); Demand (rising or seasonal-in-peak 2, flat/falling 1, no cluster 0); Fit (answers a verbatim question 2, a drafted one 1); Proven (cluster position index >1.1 → 2; <3 sends or 0.9-1.1 → 1; <0.9 → 0). Show the breakdown in the report.
- CHOOSE 3 items from 3 DIFFERENT clusters: 2 EXPLOIT (highest scores) + 1 EXPLORE (best item from a cluster not used by the exploit items, preferring <3 sends or unused for 6 weeks). Each item's "why it matters" answers one of its cluster's questions.
- POSITION: run `shuf -i 1-3 -n 1`; the EXPLORE item takes that position, the exploit items fill the other two by score (higher score first).
- A rule not yet in force (bill, proposal) is written as one ("a proposal, not yet law", in {{LANGUAGE}}).
- Every item link gets `utm_content={slug}`; one item = one cluster = one link.
- After creating the campaign, write 3 `issue_items` rows (date, beat, campaign id, subject, position, slug, exploit/explore, score, legal status, link). Leave unique clicks, delivered and position index empty: the signals routine fills them.

FORMAT (roundup: it clearly outperformed essays on the list this was built on):
- Search the web for news from the last 7-10 days on: {{BEAT}}. Prefer {{SOURCES_PREFERRED}}. Open every candidate; drop what you could not open.
- Do NOT cover {{OTHER_BEAT}} (the other weekly email) and never these topics: {{BANNED_TOPICS}}.
- Pick 3 items (by score if the research block ran, else the 3 most useful for the reader). Structure: greeting + max 2 sentences; 3 NUMBERED items, each = bold title + 2-4 plain sentences + "Why it matters for you:" (practical consequence, in {{LANGUAGE}}) + "Source:" link; 1 closing line; CTA; signature; P.S.; unsubscribe footer.
- Subject: roundup style naming 2 of the topics, max 60 characters, no emoji, no clickbait.
- Fewer than 3 fresh items: 2 + 1 evergreen, and say so in the report.

RULES: never invent numbers (only from the cited sources); never name clients; never use: {{WORDS_NEVER}}; no em dashes; 350-550 words; ONE discreet CTA after the first 2/3: {{CTA_URL}}; signature "{{OWNER}}<br>{{BUSINESS}}"; P.S. one line with {{CTA_URL}} or {{SITE_URL}}. Last element, always: the {{ESP}} unsubscribe link in a small grey centered line. Email-safe HTML only (<p><b><a><br><hr>).

DELIVERY: compute the send time with `date` ({{SEND_TIME}}, timezone {{TIMEZONE}}). With the {{ESP}} connector create ONE campaign: name "{{BUSINESS}} - {YYYY-MM-DD} - {{BEAT_NAME}}", sender {{SENDER_NAME}} <{{SENDER_EMAIL}}>, list {{LIST_MAIN}}, {{APPROVAL_MODE}}. Send a test to {{TEST_RECIPIENTS}}.
- APPROVAL_MODE auto = scheduled at the send time; the report says how to stop it before then.
- APPROVAL_MODE human = saved as draft; the report asks for approval.

REPORT (always, to {{NOTIFY}}): subject, 2-line summary, send time or "awaiting approval", sources used.
If the {{ESP}} connector is missing or refuses the sign-in: still write the email, report "{{ESP}} needs a new login in claude.ai connector settings" with the full subject and text, and create nothing.

GUARDRAILS: one campaign per run; never edit or resend existing campaigns; no curl, webhooks or other channels if the connector fails.
