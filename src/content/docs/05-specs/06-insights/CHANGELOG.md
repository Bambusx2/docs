---
title: "E06 Insights & Commentary — Package Changelog"
---

## Unreleased

No version number and no date: the root bundle has not been re-released, and a pack must not claim
a released number ahead of it.

**2026-09-15, recorded 2026-12-04 — opening Insights clears the new-articles alert.** Under
[ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push),
new articles show on the bell as `insight_published` ([10-alerts AR-15](/05-specs/10-alerts/02-specify/#ar-15--see-newly-published-insights)).
**IC-01** gains one line: opening the first page marks Insights seen, up to the newest article on it;
later pages, an empty page, the Home preview and an impersonated session mark nothing. **IC-04** stays
Won't, with a note pointing to AR-15. openapi.yaml unchanged.

**The feed is real now, and three rules did not survive contact with it.** OnePoint published
`https://www.onepointbfg.com/news/rss.xml` — HubSpot RSS 2.0, ten items, no archive. `feed.md` §4.1
already names RSS as an input, so nothing here is a new integration; what changed is that the
prose rules were written against a feed nobody had read yet.

**`excerpt` is omitted, never synthesised from the title.** IC-01's partial-article rule prescribed
exactly the fallback the never-invent constraint forbids: a card whose excerpt repeats its own
headline. Six of the ten live items carry no usable prose — one has no text at all, one reads
"Media Feature", one repeats its title, three are bylines — so the field is dropped and the card
renders title, date and thumbnail. That is a complete card, not a degraded one. `excerpt` also
leaves `required` in `openapi.yaml` and loses its `Yes` in `data-model.md` §6.1.

**Featured-first never fires on an RSS source.** RSS has no equivalent of `featured`, so IC-02's
sort degenerates to `published_at` descending. The clause stays for a JSON Feed or CMS source that
publishes the field; it is recorded because the alternative is someone seeing date order and
hunting a sorting defect that does not exist.

**Two data-model corrections forced by the live payload.** `external_id` widens from `string(64)`
to `string(512)` — an RSS `guid` is the post permalink and all ten are 73–128 characters, so the
old width rejected every article the firm publishes. `body_html` is not stored at all: the RSS body
is a teaser of about a hundred words and one item has none, so rendering it in-app would present a
fragment as the article. The property stays on the mobile contract and absent on the wire, which is
what makes IC-01 fall through to the WebView on the firm's own page.

**`status` is synthesised, and that is now written down.** RSS has no status concept; a public feed
contains published items by definition. It was the one field an adapter had to invent, and an
unrecorded assumption is the kind that gets "fixed" later.

Also: the integration doc's "target: hourly" refresh contradicted NFR-02's "≤ 15 minutes" and now
matches it.

**2026-08-27 — the simplification reaches the files it missed.** The 24 Aug changes landed in
`02-specify.md`, `openapi.yaml` and `data-model.md` but not in the overview, the feed contract, or the
global integration doc, which went on describing a `bodyHtml` branch and a detail route that no
longer exist.

- `openapi.yaml` had **`description` twice on `dataAsOf`** — a duplicate mapping key, so the whole
  nullable rationale was silently discarded and strict parsers rejected the file. Merged to one. The
  file now parses clean.
- `bodyUrl` is **required** on `InsightArticleSummary`. It is the only way to open an article, and
  `02-specify.md` calls it what every card carries; optional was wrong.
- `authorRole` removed from the schema — `02-specify.md` states it is never sent and no surface
  renders it.
- `feed.md` no longer derives an excerpt **from the title**. The RSS carries no summary element, and
  a title-derived excerpt repeats the headline back as its own summary — invented data, and the
  reason the rule was dropped from the spec on 24 Aug. `summary` is now optional and omitted when it
  cannot be derived honestly.
- Detail-route references removed from `feed.md` §9 and `insights-feed.md` §9; the API has one path.
  The now-inapplicable HTML-sanitization checkbox went with them.
- `01-overview.md` §2, §3 and §6 rewritten to the single WebView rule. §2 previously promised in-app
  sanitized HTML while §9 of the same file said `bodyHtml` is never served.
- `insights-feed.md` records the live URL and the 24 Aug delivery; `data-model.md` no longer claims
  `body_html` “stays on the mobile contract” — it is on neither the wire nor the mobile contract.

Nothing here changes behaviour. IC-01 and IC-02 were already correct; these are the files that
disagreed with them.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.
