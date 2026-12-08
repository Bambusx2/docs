---
title: "E04 Home — Package Changelog"
---

## Unreleased

No version number and no date: the root bundle has not been re-released.

**2026-10-30, recorded 2026-12-04 — Action Required on Home carries the action types only.**
`actionRequired` on `GET /api/v1/home` no longer carries new-article and new-document alerts
([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push),
[10-alerts AR-02](/05-specs/10-alerts/02-specify/#ar-02--see-action-required-on-home)); the badge still
counts them. §3's "Action Required surface" row has a note; [data-model.md §12.2](/03-data/data-model/)
likewise.

**2026-11-09 — every Home block carries `sourceLabel`.** `netWorth`, `portfolioSummary`,
`portfolioAllocation` and `planningAllocation` each carry the `sourceLabel` and `dataAsOf` of the
endpoint they mirror ([E07](/05-specs/07-portfolio/02-specify/#source-and-as-of),
[E08](/05-specs/08-planning/02-specify/#source-and-as-of)), so Home shows Source and As of under each widget
from the same request. The composite has no label of its own. See
[data-model.md §12.2](/03-data/data-model/).

**2026-11-03 — `portfolioSummary` on `GET /home`.** The composite carries the P-01 household summary so
Home loads with one request. Rules are in [E07 P-07](/05-specs/07-portfolio/02-specify/#p-07--see-portfolio-context-on-home)
and [data-model.md §12.2](/03-data/data-model/).

**2026-08-27 — the three things Home promised and never wrote down.** §3 gains constraints rows for the
**greeting** (`preferred_name` falling back to `first_name`, no surname per ADR-050), for **shortcuts**
(entry points with no behaviour of their own; a flag-off domain loses its shortcut rather than showing a
disabled one), and for **placeholder**, which was used throughout §3 and §8 without ever being defined and
is easily confused with flag-off — flag-off *removes*, a placeholder is a neutral non-live slot.

The **shortcut inventory** is now a tracked open item rather than an unstated assumption. It is promised at
§3 and demoed at §8 Path 2, but no document lists which shortcuts exist or where each navigates; only the
rule for removing them exists. It lives in Figma alone, which means a Figma change silently changes scope.

The `GET /home` **casing ambiguity** is resolved upstream in [data-model.md §12](/03-data/data-model/):
that table stays `snake_case` like every other entity table, and the note now states plainly that the wire is
`camelCase` and the OpenAPI fragment is authoritative for the name a client sees. E05 and E06 quoted wire
fields in snake_case; both are corrected. E04 ships no fragment of its own, so nothing had been arbitrating.

Also: `05-specs/README.md` “What each pack adds to Home” omitted **E09**, though this pack's §7 lists a
Documents shortcut gated on `documents_enabled`. Row added.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.

Overview-only pack (no specify).
