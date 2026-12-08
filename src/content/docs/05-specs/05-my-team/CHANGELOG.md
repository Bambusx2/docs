---
title: "E05 Your Team — Package Changelog"
---

## Unreleased — the order of members without `sortOrder`, 2026-12-07

**Spec catches up with middleware; no behaviour or contract change.** The Callaway resource now sends
`sortOrder` on each member of `advisors` (`Sort_Order__c`), and middleware already stores and orders by
it. The fallback for a member without one was still described as *primary-first then name*, but
middleware has used the member's position in the resource's response since 2026-10-19 (middleware
`fe9b885`): the resource
orders its own list, and it no longer sends `isPrimary`, so the old rule would have overridden
Salesforce's order with first names A–Z.

- [02-specify.md](/05-specs/05-my-team/02-specify/) "Required for ordered UX" and [salesforce.md](/05-specs/05-my-team/05-contracts/salesforce/)
  §2.1 (the `Sort_Order__c` row and its footnote): `sortOrder` from the resource; without it, the position
  in the response counted from 0, not re-sorted. Stated: such a member sorts ahead of members ranked
  10, 20, 30 while the field is rolled out.
- [01-overview.md](/05-specs/05-my-team/01-overview/): the Ordering row and the delayed-fields risk row, the same.
- Ordering itself is unchanged: `sort_order` ascending, ties `is_primary` first, then `display_name` A–Z.
  OpenAPI unchanged.

## Unreleased — replaced photo text restored, 2026-12-04

**Editorial; no behaviour or contract change.** The advisor-photos change rewrote two baseline lines
in place. They are back, ahead of the text that amends them: the "Photo URLs" risk row in
[salesforce.md](/05-specs/05-my-team/05-contracts/salesforce/) (struck, *Measured 2026-11-18*), and "Else initials
avatar" on `photo_url` in [data-model.md §7](/03-data/data-model/) (*Amended 2026-11-18*).

## Unreleased

No version number and no date: the root bundle has not been re-released.

**2026-11-30 — advisor photos are served by middleware (OpenAPI 1.1.0).**

Since 2026-11-18 the Callaway resource sends `photoUrl` per member. It is a
`…file.force.com/profilephoto/…` URL that opens only with a Salesforce session, and without one it
redirects to the Salesforce login page. Middleware passed it through unchanged, so the app could never
load a photo and always showed initials. Nothing broke, because NFR-03 covers it, but no photo was ever
shown.

- `02-specify.md` **MT-01**: the team pass downloads each photo with the integration credential and
  stores one copy per advisor. Only `200` with `image/jpeg|png|gif` up to 1 MB counts, and redirects are
  not followed. A failed download keeps the previous copy and never fails the pass. A failed URL is
  retried after one hour, not on every pass: the team pass reaches a household about every two
  minutes, which would mean about 30 tries an hour. A new URL is tried at once. Each advisor is
  downloaded at most once per pass. Edge cases for a
  refused photo request and for advisors without a photo of their own. **MT-02**: the Home preview uses
  the same `photoUrl`.
- `openapi.yaml` 1.1.0:
  - `TeamMember.photoUrl` is now a path on this API, `/api/v1/team/photos/{sfUserId}?v=…`
    (`uri-reference`), omitted when no photo is stored;
  - new `GET /api/v1/team/photos/{sfUserId}`: `200` image with `ETag` and `Cache-Control`, `304`, `401`,
    `403 feature_disabled`, and `404 not_found` for a user not on the household team or with no photo.
    There is no `503`, because the path reads the stored copy.
- `salesforce.md` §4.1: the 2026-11-18 download test, why `fullEmailPhotoUrl` is never used, and one
  question for Callaway: how a User with no photo of their own is recognised.
- `data-model.md` §7.1 `photo_url` is the Salesforce URL and is never served; new §7.3 `AdvisorPhoto`,
  with `failed_url` / `failed_at` for the one-hour retry delay.

Storage is middleware's database, not Azure Blob. About 10 MB for a few hundred advisors does not
justify a new Azure resource, and the photos are a Tier A cache under ADR-002 like the rest of the team.
No new ADR: ADR-001 already says the app reaches Salesforce only through middleware.

**2026-09-11 — `dataAsOf` is nullable, which is what middleware has always served.**

`05-contracts/openapi.yaml` only; no story text changed.

`TeamListResponse.dataAsOf` was `required` with no `nullable`, while `TeamListResponse.DataAsOf` is
`DateTimeOffset?` and serialises `null` for a household the team pass has never projected. The
contract and the code disagreed, and the code was right: `null` is how "no pass has succeeded yet"
is said. Omitting the key would break `required`, and inventing a timestamp would claim a freshness
the row does not have.

This is not hypothetical — it is the **live** response today. Filter condition 3 withholds every
member while `Role_Type__c` / `Mobile_Client_Facing__c` are unsupplied, so a live household gets
`{"members": [], "dataAsOf": null}`, which the published contract declared invalid.

[E06 filed the identical amendment on 2026-08-25](/05-specs/06-insights/changelog/) for the same field,
the same reason and the same code behaviour. This pack did not, and that omission — not any
difference in the two implementations — is the whole of why the two contracts disagreed. Worth
remembering when the next pack serialises a nullable stamp.

The test that should have caught it asserted only that the key exists
(`TeamEndpointTests.cs:59`, `TryGetProperty("dataAsOf", out _)`), never that the value parses as a
`date-time`. Tightened alongside this entry.

**2026-08-31 — `/team` stops declaring a `503` it cannot send.**

`05-contracts/openapi.yaml` only; no story text changed.

`GET /api/v1/team` declared `503: UpstreamError`. It has no upstream. The path reads the projection the sync worker writes and makes no Salesforce call — [ADR-001](/01-constitution/constitution/#adr-001--middleware-as-the-only-mobile-data-plane) keeps mobile off Salesforce entirely — so middleware has never sent it and cannot. A declared status nobody sends is worse than an undeclared one: it asks every client to write and test a branch that is unreachable, and while it sits there it hides the actual answer, which is that staleness on this path is reported through `dataAsOf` and never through an error.

`GET /api/v1/team/{memberId}/meeting-types` **keeps** its `503`, and `components/responses/UpstreamError` stays. That one does reach a scheduling provider, and it is a V2 route ([ADR-056](/01-constitution/constitution/#adr-056--scheduling-moves-to-v2)) whose upstream has not been chosen yet — removing it would be deleting a requirement rather than a wrong one.

**2026-08-27 — the ADR caught up with the pack, and the card stopped promising fields it may not get.**

[ADR-056](/01-constitution/constitution/#adr-056--scheduling-moves-to-v2) supersedes
[ADR-034](/01-constitution/constitution/#adr-034--calendly-depth-in-v1). Since 1.0.1 this pack, the
specs index and the status tracker all had scheduling at V2 and **MT-03** *Won't*, while ADR-034 remained
Accepted and read *"Calendly is the V1 adapter"* — so the highest-precedence record contradicted every
document below it, and a reader following precedence would have built it. The design in ADR-034 is
unchanged and still the contract for the day it ships; only the date moved.

**MT-01 card fields now match the wire.** On 2026-08-25 `role`, `initials`, `firstName` and `lastName`
were relaxed to optional in `openapi.yaml` because the Callaway resource supplies only `userId`, `name`,
`isPrimary`, `email` and `phone` — but `02-specify.md` still said every card shows role and an avatar. A
card now renders without the role line rather than showing a placeholder, and middleware does not invent
what it was not given.

The Callaway resource path is updated to `/services/apexrest/mobile/v1/team` per the 26 Aug design
revision. The 1.0.1 entry below keeps the old path, since that is where the 4-and-18-member measurement
was taken.

Also: §9 claimed “§8 Paths 1–3” after 1.0.1 removed Path 3; `home.team_preview` corrected to
`home.teamPreview` (the wire is camelCase — see [data-model.md §12](/03-data/data-model/)); the
horizontal rule at the top of §0 was being swallowed into the preceding sentence.

**Still blocked, unchanged:** `Role_Type__c` / `Mobile_Client_Facing__c`. Filter condition 3 excludes
everyone until Callaway ships one of them, so both sandbox households render empty. Now tracked in
[status.md](/04-integrations/status/), which had no E05 row at all.

## 1.0.1 — 2026-08-11

**Scope — scheduling moved to V2.** The calendar solution is not finalised, so **MT-03** becomes
Won't and the pack now covers Call and Email only. Reduced to a MoSCoW tag per the Won't rule in
[AGENTS.md](/agents/). `05-contracts/scheduling.md` and
[calendly.md](/04-integrations/calendly/) are retained unchanged and marked V2 — the
provider-agnostic port is the part worth keeping whichever calendar wins, so deferring the provider
decision costs nothing structurally. `team_scheduling` stays in the CFG-04 catalogue as a V2 key,
platform-off, alongside `documents_docusign`. §8 loses Path 3; the acceptance bar is now two paths.

**Contract — the client-facing filter is required, not preferred.** In `05-contracts/salesforce.md`
§2.1, `Role_Type__c` and `Mobile_Client_Facing__c` move from **Should** to **Yes†**, with a footnote
stating that at least one of the two must be supplied and that a household whose team cannot be
filtered returns an **empty** list rather than an unfiltered one. §2.2 gains a *Required for UX*
column so the split-name requirement (initials, surname sort) and the `IsActive` filter input are
explicit rather than implied.

Why it was raised: both are inputs to the §3 filter, so neither is optional in practice. With
neither, the only remaining discriminator is free-text `TeamMemberRole` against a firm allow-list,
which admits back-office staff the first time a role label is typed differently. `Role_Type__c` is
preferred because a closed picklist cannot drift.

Measured against the sandbox on 2026-08-11, which is what settled it: two households read through the
Callaway `/accounts/v1/team` resource returned **4** and **18** members respectively, each carrying
only `userId`, `name`, `email`, `phone` and `isPrimary`. Nothing in that payload distinguishes an
advisor from back-office, so under this rule both households render empty until one of the two fields
ships. That is the intended outcome — an unfiltered team is a privacy problem, an empty one is a
visible gap.

**Contract — `IsActive` moves off the wire.** Callaway confirmed on 2026-08-11 that the resource
*"is only pulling ACTIVE users, inactive are ignored"*, so §3 condition 1 is satisfied before the
payload arrives. `is_active` is no longer projected: a column that is always true restates the query
rather than recording a fact. §3 is now a table naming **where** each condition is enforced, which
also makes visible that condition 3 is the blocked one.

The cost is written into §2.2 rather than left to be discovered: a departed advisor now leaves by
disappearing from the response instead of arriving flagged inactive, so the projection must read
absence as removal. That holds only while the upstream filter does.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.
