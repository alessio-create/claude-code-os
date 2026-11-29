# Verification playbook

Work through these in order. Each block states what counts as a verified answer, and what the second check is before you may call something absent.

Scratch files go in a temporary folder, never in the user's project folders.

---

## 1. Identity and legal entity

Goal: know exactly who you are talking to and which company it is.

- Calendar booking: exact company name, attendee name, **email domain**, any notes typed at booking.
- Search the company name plus its city or region in the public company registry for its country, and in the aggregators that republish it.
- Capture: founding year, declared sector, registered address, declared headcount.

**The email domain is a lead, not a fact.** People book with a domain they no longer use as their main site. Check it separately (block 2).

**Never put revenue, profit or headcount into a line the user will say out loud.** Record it in the dossier only as sizing context, with the explicit instruction not to quote it. If your figure disagrees with one the user quotes, say so plainly and name both sources.

**Who decides.** If you cannot confirm the attendee's role, do not assume it. Make it question 1 of the call.

---

## 2. The real domain, including the ones they forgot

Goal: find every domain connected to them, and which one is actually alive.

Check, in this order:

1. The domain in their email address.
2. Any domain named in directories, LinkedIn, or the booking notes.
3. **Guess the obvious ones.** For a professional: `<surname><profession>`, `<profession><surname>`, `<firstname><surname>`. For a company: `<name>`, `<name><activity>`. Try the country's own ending and `.com`. Skipping this step is what produced the "they have no website" error.

```bash
for d in smithlaw.com lawyersmith.com johnsmith.com; do
  printf "%-32s " "$d"
  curl -sk -L --max-time 12 -o "chk_$d.html" \
    -w "HTTP:%{http_code} URL:%{url_effective} SIZE:%{size_download}\n" "https://$d/"
  grep -io "<title>[^<]*</title>" "chk_$d.html" | head -1
done
```

Read the results carefully:

- A **redirect** to a different domain means the brand they actually use is the redirect target.
- A tiny page (under about 2 KB) whose text says the domain is registered or for sale is a **parking page**, and the `<title>` usually names the hosting reseller, not them.
- A TLS error such as `Host: X is not in the cert's altnames` means **HTTPS is broken on their own domain** and browsers warn visitors. Verifiable, concrete, and safe to raise.
- `HTTP:000` on `https://` while `http://` works means there is **no working HTTPS at all**.

Only after all three checks fail may you write "they have no website".

### Confirm identity by data, never by name

A domain carrying their name is not proof it is them. In testing, a lawyer's name matched a photographer on one domain and a **different lawyer with the same surname** on another.

Confirm by cross-matching something only they have: the phone number or the email address from the calendar booking, found in the site's footer or contact page. State in the dossier which field matched. If nothing matches, the domain is not theirs, whatever the name says.

### Find the sibling properties

Most prospects own more than one web property, and the extra ones change the read completely. Look for:

- **Subdomains**: `lp.`, `landing.`, `blog.`, `academy.`, `shop.`
- **Second-language sites** on a separate domain, common for anyone serving an immigrant community or exporting
- **Old domains** still resolving from a previous brand

Search for their name and their phone number, not just their main domain. Then fetch each property found and treat it as a full site: its own contact channels, its own forms, its own widgets.

This block is not optional. In testing, the WhatsApp button and the working lead form both lived on a landing page and a second-language site, not on the main domain. Two research runs that checked only the main site reported "no WhatsApp" and were wrong.

Note the footer of every property: it often carries **the name of the agency that built it**, which tells you who the incumbent is. Record it, and never attack them by name.

---

## 3. Technical state of the live site

```bash
curl -sk -L --max-time 25 -o site.html \
  -w "HTTP:%{http_code} URL:%{url_effective} SIZE:%{size_download} TIME:%{time_total}s SSL:%{ssl_verify_result}\n" \
  https://example.com/
grep -oiE "<title>[^<]*</title>|<meta[^>]*name=[\"']description[\"'][^>]*>|<meta[^>]*viewport[^>]*>|generator[^>]*content=\"[^\"]*\"" site.html | head -6
```

What each tells you:

- **`SSL:0`** = certificate valid. Anything else = browser warning for visitors.
- **No `viewport` meta** = the site does not adapt to phones. Verifiable and serious.
- **`generator`** = the platform (WordPress, Wix, Squarespace). Names the ceiling they will hit.
- **`SIZE`** = weight of the HTML document. Use it as a rough signal only, and measure the full page in a browser before quoting a number.
- **A `<title>` that repeats the same phrase twice** = keyword stuffing, a technique that now hurts them.
- **Someone else's brand in the `<title>`** = a template or reseller page never customised.

---

## 4. Structure and page inventory

The number of pages is usually the whole story: a one-page site cannot answer more than one question.

```bash
grep -oiE 'href="(https://example\.com)?/[a-z0-9/_-]*"' site.html \
  | sed 's/href="//;s/"$//;s|https://example.com||' | sort -u | head -50
```

Then check every page actually resolves:

```bash
for p in / /about /services /blog; do
  printf "%-32s " "$p"
  curl -sk -L --max-time 15 -o /dev/null -w "HTTP:%{http_code} SIZE:%{size_download}\n" "https://example.com$p"
done
```

Read the slugs, not just the count:

- Slugs beginning `copy-of-`, or ending `-1`, are **duplicated working pages left published**. Duplicate content confuses search engines and proves nobody maintains the site.
- Default builder slugs (`about-1`, `page-2`) mean the page was never named.
- Missing pages for services they say they sell is the core finding of most dossiers.

---

## 5. What they already tried to build

The most valuable block. Page names and module slugs reveal the product they attempted.

```bash
grep -oE '"title":"[^"]{4,110}"' site.html | sed 's/"title":"//;s/"$//' | sort -u | head -40
grep -oiE 'wp-content/plugins/[a-z0-9_-]+|wp-content/themes/[a-z0-9_-]+' site.html | sort -u
```

Names like *booking calendar*, *plans and pricing*, *my subscriptions*, *account settings*, *loyalty programme*, *training area* mean they tried to build a **platform** (bookings, subscriptions, members, courses) on a website builder. That is the sale: they already have the vision and hit the ceiling of the tool.

A generic free theme with no customisation means there is **no brand identity**, only a template.

---

## 6. Reviews

Reviews load in JavaScript almost everywhere. Never conclude from fetched text.

```bash
grep -oiE 'trustindex|elfsight|trustpilot|review-item|testimonial[a-z-]*|reviews?-widget' site.html \
  | sort | uniq -c | sort -rn | head -20
```

Capture the count, the platform, the verbatim text, the author names and the dates. Then read what they are **about**: reviews clustering on one service are the strongest asset in the whole dossier, because they prove demand in the exact area worth building a page for.

Google-sourced reviews also prove a **Google Business Profile** exists, which is its own local lever. Note the count: a low number is a cheap, fast fix worth raising before anything else.

---

## 7. Contact paths

```bash
grep -oiE '<form[^>]*>|tel:[^"]*|mailto:[^"]*|wa\.me/[^"]*|whatsapp[^"<]{0,40}|calendly[^"]*|cal\.com[^"]*|click-to-chat[^"]*' site.html | sort -u
```

Chat widgets inject their link in JavaScript, so grep for the **plugin name** as well as the link.

**Run this on every property found in block 2, not just the main domain**, and on at least the home and the contact page of each. A channel missing from two pages of one site is not a missing channel.

**Check the context of every match before trusting it.** In testing, a grep for the name of a chat tool matched a CSS variable with the same word in it. Read the surrounding characters; a raw hit count lies in both directions.

Then map what exists against: a form, a booking calendar, an automatic reply, and somewhere the contact is recorded. The missing ones are the system to propose.

Note which email addresses the site shows. Free mailbox addresses on a site that has its own domain is a small, true, easy-to-fix observation.

---

## 8. Social channels

```bash
grep -oiE 'https://(www\.)?(facebook|linkedin|instagram|youtube)\.com/[^"?]{3,60}' site.html | sort -u
```

The URL shape is the finding:

- `facebook.com/profile.php` or `linkedin.com/company/<numbers>` = **never configured**, still on the auto-generated address.
- A chosen handle = someone looked after that channel.

Check follower counts and last-post dates in the browser, not by fetching. If you cannot, label them `to verify`.

For advertising, the platform's public ad library is the check. If you cannot reach it, say so rather than assuming.

---

## 9. The competitive query

The single most persuasive artifact in the dossier.

Take a service they genuinely sell, add their city, and search it. Record who ranks, and **why**: almost always because the winner has a page dedicated to that one service.

Strongest form: the winner is in the same town. Record their address to prove it.

Present it as a plain ranking with the reason beside each name. No adjectives. Never say the competitor is better, only that they have the page.

For a regulated professional, never let the comparison become a comparison between people. Compare pages, not professionals.

---

## 10. Mark your confidence

Before writing the dossier, split every finding into two lists:

- **Verified**: checked directly, reproducible in a browser during the call.
- **To verify**: plausible but unconfirmed, or reported by the user and not independently checked.

The second list goes into the dossier under its own heading, with the instruction to confirm on screen before saying it out loud. Never quietly promote something from the second list to the first.
