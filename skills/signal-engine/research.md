# Research layer: topic map, trend scoring, learning loop

Makes topic choice evidence-based: what the audience searches for, what is rising this week, and what this list actually clicks. Needs a writable table store reachable by connector (`{{RESEARCH_STORE}}`: Airtable base or Postgres/Neon; Google Drive is read-only).

## Store (create at install)
| Table | Columns |
|---|---|
| `topic_map` | slug (= utm_content), cluster name, beat (A/B), head term, questions (3-5, each marked `verbatim` or `drafted`), searches (head term: last month + 12-month avg + month of data), trend (rising / flat / falling / seasonal + peak months), intent (learn/compare/act), sources, status (active/paused/needs data), updated |
| `issue_items` | one row per item: date sent, beat, campaign id, subject, position 1-3, slug, role (exploit/explore), score, legal status (law/proposal/guidance/n.a.), link, unique clicks, delivered, position index |
| `cluster_stats` | slug, sends, unique clicks, click rate, position index, hot contacts, bookings, clients, last used |
| `handoffs` | one row per handed-off contact: date, name, email, campaign id, signal (booking/reply/click), status (new/called/interested/client/not a fit/no answer), owner, updated. Never the clicked topic. |

## 1. Topic research (at install, in session; refreshed monthly by `templates/topic-research.md`)
1. List 15-30 candidate clusters for {{AUDIENCE}} from the business's own FAQ, sales calls and replies, the beats, and competitors' blogs/newsletters.
2. **Searches**: per cluster, one HEAD TERM that is year-neutral ("flat-rate tax scheme", not "flat-rate tax scheme 2027"). Record last month and the 12-month average, with the tool and the month of data. Never sum keywords. No tool or no row = "n/d". Volumes need a keyword tool, which usually runs only in a local session: refresh them every 3 months there; the monthly cloud refresh keeps the last values and reports their age.
3. **Trend**: Google Trends through the Apify connector, actor `apify/google-trends-scraper`. Input: `searchTerms` = all head terms in one run, `geo` = {{TRENDS_GEO}}, `viewedFrom` = same country in lowercase, `timeRange` = `today 5-y`. Interest is relative (0-100), not volume.
   - `rising`: mean of the last 3 months ≥ +20% vs the same 3 months a year earlier. `falling`: ≤ -20%. Otherwise `flat`.
   - `seasonal` + peak months: in at least 3 of the last 4 years the same month(s) sit ≥30% above that year's mean. Seasonal wins over rising/falling.
   - "Not enough data" or all zeros = `n/d`. Never guess a trend.
   - Rising related queries become candidate clusters for step 1 of the next refresh, never items in an email directly.
4. **Questions**: `verbatim` only if copied from a source that shows real people asking (search "people also ask", forums, Q&A, the business's own inbox/calls), with the source. Otherwise `drafted`.
5. Keep 8-15 clusters with real demand and a fit to the business.

## 2. Trend scoring (every content run)
Budget: at most 15 searches + open the 6 best candidates (WebFetch). Search the 4 active clusters with the highest demand that were not used last week, plus dated primary sources from {{SOURCES_PREFERRED}}.

**Gates first (fail = drop):** opened or dated by a primary source; any deadline in it falls AFTER the send time; not in {{BANNED_TOPICS}}.

Then score 0-2 per axis, total /12:
| Axis | 0 | 1 | 2 |
|---|---|---|---|
| Fresh | >10 days or date unknown | 4-10 days | ≤3 days |
| Source | blog/aggregator | reputable press (tiers from intake) | primary (official, research, regulator) |
| Coverage | 1 publisher | 2 | 3+ different publishers (syndicated copies count once) |
| Demand | no cluster | cluster flat/falling, or seasonal out of peak | cluster rising, or seasonal in peak |
| Fit | generic | answers a `drafted` question | answers a `verbatim` question |
| Proven | cluster position index < 0.9 | <3 sends, or index 0.9-1.1 | position index > 1.1 |

**Legal status:** an item about a rule that is not yet in force (bill, proposal, consultation) is written as such ("a proposal, not yet law") and logged with status `proposal`.

## 3. Learning loop (explore/exploit)
- 3 items from 3 DIFFERENT clusters: 2 **exploit** = highest scores; 1 **explore** = best-scoring item from a cluster not used by the two exploit items, preferring clusters with <3 sends or unused for 6 weeks. Cold start (no stats): same rule.
- **Position is random.** Item 1 always gets more clicks than item 3. The explore item goes in a random position (`shuf -i 1-3 -n 1`); the exploit items fill the other two by score. Never compare raw click rates across positions.
- **Position index** = (item unique clicks ÷ delivered) ÷ the mean of that ratio for the same position over this engine's last 90 days. Fewer than 6 past items in that position = 1.0 (not yet comparable). Cluster position index = mean of its items' indexes. Rank clusters by it, not by raw click rate.
- **Outcomes beat clicks.** Every hand-off is a `handoffs` row and the caller sets its status. Clients are credited to the clusters their contact clicked, looked up per recipient in the ESP at recompute time, so the topic is never stored next to the person. Report clients per cluster next to clicks.
- Every item link carries `utm_content={slug}`; one item = one cluster = one link.
- The signals routine updates `cluster_stats` from per-link clicks and from which items hot contacts clicked.
- No conclusion before a cluster has 3 sends; report counts, not only percentages. 0 clicks after 4 sends → `paused` (the monthly refresh may revive it).
