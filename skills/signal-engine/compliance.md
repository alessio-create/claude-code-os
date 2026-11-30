# Compliance by sector

Not legal advice: these are the checks that must pass before deploy. Unsure = ask a human reviewer.

## Every business (EU/GDPR)
- Email list: each contact gave the business their address and a marketing basis (consent or existing customer with opt-out). Treatment/service consent is not marketing consent.
- Scraped or registry data (professional registers, company lists, directories): no email, no phone, no SMS. LinkedIn matching only; the Lemlist sequence links a privacy notice (GDPR art. 14).
- Phoning hot contacts: only if the basis covers phone contact; otherwise the hand-off says "reply by email".
- Footer: unsubscribe link + the sender's postal address (required by most ESPs and by CAN-SPAM).
- `handoffs` holds names and emails: share it only with the people who call, keep rows 12 months, and never store the clicked topic next to the person (the ESP already holds the clicks).

## Lawyers / professional orders (Italy)
- Have the copy checked against the professional code (for Italian lawyers, Codice Deontologico Forense art. 35-37: informative, no client poaching, no fee comparisons).
- Writer is not a lawyer → never address readers as a colleague; never legal advice in the email.

## Health (clinics, physio, dentists, pharmacies)
- Health data is special-category (GDPR art. 9). Which item someone clicked can reveal a condition: the hand-off NEVER names the topic, the item or the reply text; only "clicked on the email of {date}" / "asked for an appointment".
- Health advertising (Italy L. 145/2018 c.525): informative only. No promised results, no prices/discounts/promos, no testimonials, no diagnoses.
- Human approval for every issue (`APPROVAL_MODE human`).

## Finance / insurance / debt
- No return, saving or debt-reduction promises (e.g. "cut your debt by up to 80%"); human approval for every issue.
- Debt and financial distress are sensitive: same hand-off rule as health (never name the clicked topic or the reply text).
