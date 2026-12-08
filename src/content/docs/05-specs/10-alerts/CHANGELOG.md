---
title: "E10 Action Required — Package Changelog"
---

## Unreleased — arrival alerts (ADR-065), 2026-09-15 to 2026-10-30, recorded 2026-12-04

**Built in middleware between 2026-09-15 and 2026-10-30 and written down only there; this is the
bundle catching up.** Code ahead of contract. Every change is a dated note or an added row; no earlier
text was changed.

**2026-09-15 — two arrival types, [ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push) (Accepted).**
The client asked to see new articles and new vault documents. The bundle had both only as OS push
(IC-04, DOC-10), which ADR-032 keeps Won't, so they arrive on the existing bell instead.

- New **AR-15** `insight_published` and **AR-16** `document_uploaded`, both Must, `info`, dismissible.
- Measured against a per-client mark (`ClientUser.insights_seen_at`, `documents_seen_at`) that floors at
  activation, so a new client is not told about the back catalogue. Cleared by dismiss or by opening the
  domain's list. New [computation.md §2.2](/05-specs/10-alerts/05-contracts/computation/).
- NFR-05 and ADR-016 amended: the bell carries arrivals as well as tasks.
- openapi.yaml: `AlertType` gains both values, `relatedEntityType` gains `insight`; deep links, action
  labels, `createdAt` and the dismiss rule per type.

**2026-10-27 — one `document_uploaded` row per document** (product). Each row carries the document id
and opens that document (`onepoint://documents/{id}`). Resolved per person: opening the document
(`POST /api/v1/documents/{id}/seen`, [E09](/05-specs/09-documents/changelog/)) or dismissing the row writes
one `ClientDocumentSeen` row. Opening the list no longer clears anything; `documents_seen_at` is now
only the floor.

**2026-10-30 — Home carries the action types only** (product, relayed by the mobile lead). With a row
per document, Home could fill with documents. `GET /api/v1/home` `actionRequired` is now the
non-arrival types; the arrivals stay on `GET /api/v1/alerts` and in `totalOpenCount`. NFR-02 amended:
the badge equals `/alerts`, Home's list is a subset. New computation.md §4.1. This is the amendment
middleware's TASKS.md recorded as owed.

**Also recorded:** `POST /api/v1/alerts/{alertId}/dismiss` answers `403 alert_dismiss_impersonated` for an
impersonated session. Middleware has done so since 1.0.2; the contract did not declare it.

**Open:** AR-01 and 01-overview §3 say the bell opens Home's Action Required section. Since 2026-10-30
that section no longer holds everything the badge counts, so the bell needs to lead to the full list.
Recorded as a note on both; the app owns the destination.

### Versioning — to set on merge

openapi.yaml `info.version` 1.1.0 (minor: added enum values, an added response, nothing removed).
02-specify.md stays at its released number until the bundle is reissued.

## 1.0.2 — 2026-09-12

**Contract amendments found by building the pack.** Four gaps, all technical rather than product:
none changes what a client sees, what the badge counts, or which alert types exist. The Must set
(**AR-01**, **AR-02**, **AR-03**, **AR-05**, **AR-07**, **AR-08**, **AR-09**) plus Should **AR-06** are
implemented against fixtures; **AR-10** is not (see below).

**1. `Alert.id` is deterministic.** `openapi.yaml` declared `format: uuid` and `computation.md` §3
asked in prose for "a stable `id` per `(clientUserId, alertType, relatedEntityId)` tuple", which a
fresh GUID per read satisfies completely — nothing is stored for a primary key to live on. The
derivation is now part of the contract: **UUIDv5 (RFC 4122 §4.3) over a namespace fixed for this pack,
with the name `{alertType}:{clientUserId}|{relatedEntityId}`** (`computation.md` §3.1). Two things break
without it and neither shows up in a schema check — the dismiss route answers `404` for an alert the
client is looking at, and the mobile list re-mounts every row on every poll because its keys all
changed. It also makes §3's "no duplicate open rows" structural rather than a rule to enforce, and puts
household scoping inside the id.

**2. `relatedEntityId` is a string, not a UUID.** `format: uuid` was wrong for two of the three emitted
types: `linked_account_broken` keys on the eMoney external id of the account and
`missing_required_field` on the logical required-field name. A strict client would have rejected valid
rows. Relaxed to `type: string, maxLength: 255`, with the per-type key tabled on the schema. The
`profile_proposal_decided` key remains a UUID — middleware's own proposal id, the same one
`GET /profile/proposals` returns.

**3. Dismiss semantics reconciled — `profile_proposal_decided` is dismissible.** **AR-07** said the item
"resolves when the client dismisses the alert or views the decision detail"; `openapi.yaml` said
"Must-type alerts resolve only when upstream condition clears" with `409` for anything else. Both
cannot hold for a Must type whose own story names dismissal. `02-specify.md` wins on behaviour
([AGENTS.md](/agents/) precedence) and the OpenAPI rule is now per type rather than per MoSCoW
tag. **Nothing new is stored to honour it:** the dismiss state is `ProfileProposal.DecisionSeenAt`,
which already exists, already means "the client has seen this decision", and is already stamped by
**C-25** when the decision detail is read — so dismiss and view write one fact, which is why one
sentence could name both. The other two Must types stay non-dismissible and answer `409`; for them the
original sentence was exactly right.

**4. `404` and `409` have a defined id check.** With no stored rows, "unknown alert for this client"
needed a meaning: **the id does not recompute from this client's current state.** An id from another
client, an id for a condition that has since cleared, and a fabricated id are all `404`, and
deliberately indistinguishable — telling them apart would confirm whether another household has a
broken connection (**NFR-04**). `409` is reached only for an id that *does* recompute, on a type that
is not dismissible.

**Also settled while building.**

- **Flag gating is stated per type** (`computation.md` §1.1). Alerts have no CFG-04 key of their own
  and were not given one: each type is gated on the flag of the domain it derives from and deep-links
  into, so a type whose destination screen is dark is not emitted.
- **Severities named.** `linked_account_broken` is `warning`; the two profile types are `info`;
  `critical` is reserved and unused. The pack sorted on severity without ever assigning one.
- **A deterministic third sort key** (`id` ascending), because five missing fields share a severity and
  a `createdAt` and the list would otherwise reorder between two identical polls.
- **`actionDeepLink` route syntax is middleware-chosen and owed a confirmation from the mobile team.**
  **AR-03** names destinations in prose, no contract gave a syntax, and the field is `required` — so the
  routes are now tabled on the schema rather than left implicit. Destinations are unchanged.
- **Copy is provisional.** "Alert copy freeze + client acceptance" is still open on
  `01-overview.md` §9 ("N for build"). Middleware emits `actionLabel`s quoted from the stories
  (**Relink**, **Update**, **View**) and titles and messages built from the stories' own sentences; no
  new product voice was invented, and design replacing the set is a one-file change.
- **`pendingSignatureCount` is not a field.** data-model §8.2 still lists the column and E10's OpenAPI
  never declared it. **AR-04** is Won't, `document_signature_pending` is not emitted, and the count
  could only be a permanent zero asserting the feature exists and is empty. Noted as documentation debt
  against §8.2.

**AR-10 (`planning_update`) is not built, and the reason is the trigger.** "Plan `asOf` changed since
last ack" needs a plan-level `asOf` to compare; the eMoney `Plan` middleware reads does not carry one,
and the available substitute — the nightly sync timestamp — changes on every pass whether or not the
plan did. The notice would fire daily with nothing behind it, which is the placeholder task **NFR-05**
rules out. The type stays declared-but-not-emitted so clients tolerate its absence; the story needs a
trigger from discovery.

## 1.0.1 — 2026-08-09

**Scope — the signature alert leaves V1.** DocuSign and interim signing are out of V1, so **AR-04**
becomes Won't and `document_signature_pending` is no longer an emitted alert type. Reduced to a MoSCoW
tag per the Won't rule in [AGENTS.md](/agents/).

It falls for a structural reason rather than a product one: the screen it deep-linked to is
[DOC-03](/05-specs/09-documents/02-specify/), which is also Won't. An alert whose action lands nowhere is
worse than no alert — the badge would count a task the client cannot complete.

Removed with it: the vault row from `05-contracts/computation.md` §sources and the
`document_signature_pending` emission rule, the Documents cross-pack hook, and the signature leg of §8
Path 2. `documents_enabled` still gates the Docs surface itself; it simply no longer gates an alert.

The remaining V1 alert set is `linked_account_broken` (**AR-05**) and `profile_proposal_decided`
(**AR-07**). **AR-08** / **AR-09** (resolve and refresh) are unchanged and still apply to both.

## 1.0.0 — 2026-07-17

Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md`. Overview is context and acceptance demo only.
