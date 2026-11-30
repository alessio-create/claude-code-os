# Template: monthly topic research refresh

---

ROUTINE: {{BUSINESS}} — monthly topic map refresh (1st working day, 07:00 {{TIMEZONE}}).

CONTEXT: the value emails choose topics from `topic_map` in {{RESEARCH_STORE}} and learn from `cluster_stats`. Your job: keep the map true to what {{AUDIENCE}} searches for and clicks. Method: the skill's research layer (demand, trend, results). You write only to `topic_map`.

1. READ `topic_map`, `cluster_stats`, and `issue_items` of the last 30 days.
2. RESULTS: rank clusters by clients, then position index (from `cluster_stats`; counts with each figure). Clusters with 4+ sends and 0 clicks → status paused. Clusters with <3 sends → keep, mark "needs data".
3. TREND: ONE run of the Apify actor `apify/google-trends-scraper` with `searchTerms` = the head terms of all active clusters, `geo` = {{TRENDS_GEO}}, `viewedFrom` = same country lowercase, `timeRange` = `today 5-y`. Per head term: `rising` if the last 3 months' mean is ≥ +20% vs the same 3 months a year earlier, `falling` if ≤ -20%, else `flat`; `seasonal` + peak months if in 3 of the last 4 years the same month(s) sit ≥30% above that year's mean (seasonal wins). No data or all zeros = `n/d`. If the Apify connector refuses the sign-in: keep the old trends, say so in the report.
4. DEMAND: for each active cluster, web search in {{LANGUAGE}} for what the audience is asking now (forums, Q&A, news comments, "people also ask" where visible). Update questions (keep 3-5; `verbatim` only with a source showing real people asking, else `drafted`). Do NOT touch search volumes: they are refreshed every 3 months in a local session. Report their month of data; older than 4 months → "volumes due for refresh".
5. NEW: up to 3 new clusters that fit {{BEAT_A}} / {{BEAT_B}}, taken from the actor's rising related queries or from sourced demand in step 4; add them as active with "needs data". Never add {{BANNED_TOPICS}}.
6. SEASON: list dates in the next 6 weeks that matter to {{AUDIENCE}} (deadlines, rule changes, holidays) as a note on the relevant cluster.
7. REPORT to {{NOTIFY}}: top 3 clusters by clients and by position index, trend changes, paused, new, age of the search volumes, the 6-week calendar, and one sentence: "what this list wants more of". If {{RESEARCH_STORE}} refuses the sign-in: report it and change nothing.

GUARDRAILS: write only to `topic_map`; never delete rows (pause instead); no invented numbers.
