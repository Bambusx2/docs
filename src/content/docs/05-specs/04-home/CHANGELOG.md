---
title: "E04 Home — Package Changelog"
---

## Unreleased

No version number and no date: the root bundle has not been re-released.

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
