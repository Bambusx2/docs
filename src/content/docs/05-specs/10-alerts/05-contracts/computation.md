---
title: "E10 Action Required — Alert Computation Contract"
---

> Owner: Middleware · Consumers: Home, bell badge, `GET /api/v1/alerts`  
> Behaviour: [../02-specify.md](/05-specs/10-alerts/02-specify/) · API: [openapi.yaml](/05-specs/10-alerts/05-contracts/openapi/) · Entity: [data-model.md §8](/03-data/data-model/) · ADR: [ADR-016](/01-constitution/constitution/#adr-016--v1-action-required--concrete-items-only), [ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)

Alerts are **computed in middleware** from synced upstream data at read time (preferred for Must types). The mobile app never derives alert rules locally.

> **Amended 2026-09-12** — §1 gating made explicit per type, §2 resolve rules reconciled with AR-07,
> §3 identity scheme specified, §5 dismiss state generalised. Technical amendments only; no
> client-facing scope changed. See [CHANGELOG](/05-specs/10-alerts/changelog/) 1.0.2.

> **Amended 2026-09-15, recorded 2026-12-04** — two arrival types, `insight_published` (**AR-15**) and
> `document_uploaded` (**AR-16**), under [ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push):
> rows added to §1, §1.1 and §2, and the new §2.2. **2026-10-27:** `document_uploaded` is one row per
> document (§2.2). **2026-10-30:** Home carries the action types only (§4.1). See the
> [CHANGELOG](/05-specs/10-alerts/changelog/).

---

## 1. Inputs

| Source | Used for |
|---|---|
| ~~eMoney Vault metadata~~ | ~~`document_signature_pending`~~ — **V2** with **AR-04** |
| Salesforce `FinServ__FinancialAccount__c` / eMoney linked-account sync | `linked_account_broken` |
| Salesforce Person Account (authenticated user) | `missing_required_field` |
| Salesforce `Mobile_Profile_Proposal__c` + staff decision events | `profile_proposal_decided` |
| eMoney plan `asOf` (via SF) | `planning_update` (Should — **not emitted**, see §2) |
| Feature flags (`documents_enabled`, `planning_enabled`, etc.) | Gate emission |
| Published `InsightArticle` rows ([data-model §6.1](/03-data/data-model/)) and `ClientUser.insights_seen_at` | `insight_published` — *added 2026-09-15* |
| Vault `Document` rows ([data-model §5.1](/03-data/data-model/)), `ClientUser.documents_seen_at` and, since 2026-10-27, `ClientDocumentSeen` (§5.3) | `document_uploaded` — *added 2026-09-15* |

### 1.1 Flag gating, per type

**Alerts have no CFG-04 key of their own and must not be given one.** An alert is gated by the flag
of the domain it derives from *and deep-links into*, so a type whose destination screen is dark is
not emitted. Anything else puts a task in the badge that the client cannot reach.

| `alertType` | Gated by | Why that flag |
|---|---|---|
| `linked_account_broken` | `planning_enabled` **and** `planning_linked_accounts` | Both, not either: the master hides the Planning tab and the section flag hides the screen **PL-09**'s relink lives on |
| `missing_required_field` | `profile_enabled` | **C-05** gates the My Profile surface, so it gates **C-08**'s missing-field form |
| `profile_proposal_decided` | `profile_enabled` | Same surface — **C-25**'s decision detail |
| `planning_update` | `planning_enabled` | Not emitted this delivery regardless (§2) |
| `insight_published` | `insights_enabled` | **IC-01** is the destination — *added 2026-09-15* |
| `document_uploaded` | `documents_enabled` | **DOC-02** is the destination — *added 2026-09-15* |

Stated here because the table in §2 previously read "—" for the two profile types, which is true of
the *emission condition* and not of visibility.

---

## 2. Rules by type

| `alertType` | Emit when | Resolve when | Gated by |
|---|---|---|---|
| ~~`document_signature_pending`~~ | ~~Vault doc `requiresSignature` true, signature incomplete~~ | ~~Signature complete or flag cleared~~ | **V2** — see below |
| `linked_account_broken` | Linked account `connectionStatus = broken` | Status leaves `broken` | `planning_enabled`, `planning_linked_accounts` |
| `missing_required_field` | Person Account missing required fields per **AR-06** (Should — with **C-08**) | Fields populated in SF after sync | `profile_enabled` |
| `profile_proposal_decided` | Staff approve or reject on a proposal, and the client has not seen it | Client dismisses **or** views the decision detail — the same fact, one stamp (§5) | `profile_enabled` |
| `planning_update` | Plan `asOf` changed since last ack | Client dismisses or new ack after next change | `planning_enabled` |
| `insight_published` *(added 2026-09-15)* | A published, non-retired article is newer than the client's Insights mark (§2.2) | Client opens the first page of **IC-01**, or dismisses | `insights_enabled` |
| `document_uploaded` *(added 2026-09-15)* | A document the client did not upload is newer than the client's Documents mark (§2.2) | Client opens **DOC-02**, or dismisses. *Amended 2026-10-27:* per document — the client opens that document, or dismisses that row | `documents_enabled` |

> `document_signature_pending` is **V2**. DocuSign and interim signing left V1, so **AR-04** is
> Won't and **DOC-03** — the screen the alert deep-links into — is Won't with it. The rule is struck
> through rather than deleted: nothing about the computation is wrong, it has nowhere to land. An
> alert whose action opens a screen that does not exist is worse than no alert, since the badge
> counts a task the client cannot complete.

> `planning_update` is **not emitted this delivery**, and the reason is the trigger rather than the
> MoSCoW tag. "Plan `asOf` changed since last ack" needs a plan-level `asOf` to compare, and the
> eMoney `Plan` middleware reads does not carry one. Substituting a sync timestamp would fire the
> notice on every nightly pass whether or not anything changed, which is exactly the "no placeholder
> tasks" **NFR-05** rules out — a daily informational nudge with nothing behind it is how a client
> learns to ignore the bell. **AR-10** needs a trigger from discovery before it can be built; the
> row stays because the computation is right once there is something to compare.

### 2.1 Emission detail worth stating

- **One alert per gap, not per client.** `missing_required_field` emits a row per missing field
  (**AR-06**: "an Action Required item for each gap"); `profile_proposal_decided` emits a row per
  unseen decision (**C-25**: "each proposal decision is independently identifiable").
- **A superseded proposal is not a decision.** Only `Approved` and `Rejected` emit. A client who
  edited their profile twice superseded their own earlier submission and nobody reviewed it; an alert
  for it would tell the client to attend to their own edit.
- **A row that cannot be keyed is not emitted.** A broken linked account with no eMoney external id,
  or a configured required field with no client-safe label, produces no alert and is logged instead.
  Two unkeyable rows of one type would otherwise collide onto one id (§3), and an unlabelled field
  would put configuration spelling in front of a client (**AR-02**).

### 2.2 Arrival types — added 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)), recorded 2026-12-04

`insight_published` and `document_uploaded` report an **event** — something arrived — not a state. An
article stays published whatever the client does, so "emit while true" would emit forever. Each is
measured against a per-client **mark** instead.

**The mark.** `ClientUser.insights_seen_at` and `ClientUser.documents_seen_at`. One field per domain is
both the emission threshold and the dismiss state, so the badge and the screen cannot disagree.

**The floor is activation.** A mark that was never set means "never looked", not "everything is new".
The threshold is the later of the mark and `ActivatedAt`; with neither, nothing is emitted. Otherwise
the first Home a new client loads would announce the whole back catalogue.

**`insight_published`:**

- One row per client, with no `relatedEntityId`; the row names the count. An article opens in a WebView
  on its own URL and there is no per-article screen, so N rows would carry N identical links.
- Counted: published, non-retired articles with `published_at` after the threshold. `createdAt` is the
  newest of them.
- The mark moves to the newest article **on the page shown** — not the clock, because the projection
  lags the feed — and only on the first page of **IC-01**, only when the page is not empty, and never
  for an impersonated session. A dismiss moves it to the row's `createdAt`, the newest article the
  row counted.

**`document_uploaded`, as decided 2026-09-15:** one row per client, no `relatedEntityId`, deep link to
the list, cleared by a read of **DOC-02** (not the **DOC-04** archive) or a dismiss.

*Amended 2026-10-27 — one row per document.*

- One row for each document that is not archived, was not uploaded by the client (an unreported
  uploader counts as the client's), has `uploaded_at` after the threshold, and has no `ClientDocumentSeen`
  row for this person. Newest first.
- `relatedEntityId` = the document id; `actionDeepLink` = `onepoint://documents/{id}`; `createdAt` =
  `uploaded_at`.
- Resolved per person and per document: opening it (`POST /api/v1/documents/{id}/seen`) or dismissing
  the row writes one `ClientDocumentSeen` row. A second write of the same pair is a success, not an
  error, and the row then stops being derived, so a second dismiss is `404` (§5.1).
- **Reading DOC-02 no longer resolves anything**, and `documents_seen_at` is no longer written. It stays as
  the floor, so what it already marks as seen is not announced again after the change.
- The documents list carries `isNew` per row by exactly this rule, so a row marked new and an open alert
  always agree.

---

## 3. Identity and deduplication

- Stable `id` per `(clientUserId, alertType, relatedEntityId)` tuple for the open lifecycle.
- Recompute on: login, `GET /home`, `GET /alerts`, pull-to-refresh, post-`SFSyncBatch`.
- No duplicate open rows for the same underlying condition.

### 3.1 How the id is derived — specified 2026-09-12

The bullets above asked for a stable id without saying how one is produced, and with nothing stored
there is no row whose primary key could carry the identity. A GUID minted per read satisfies the
schema and breaks two things silently, so the derivation is now part of the contract:

**`id` = UUIDv5 (RFC 4122 §4.3 — SHA-1 over a namespace plus a name) where:**

- the **namespace** is a constant fixed for the life of this pack, distinct from every other pack's;
- the **name** is `{alertType}:{clientUserId}|{relatedEntityId}`.

Three consequences, each load-bearing:

1. **Dismiss works.** `POST /alerts/{alertId}/dismiss` takes an id the client read a moment earlier,
   and the id still means the same alert.
2. **Deduplication is structural.** Two emissions of one tuple *are* one id, so the third bullet
   above is not a rule to enforce — a duplicate is unrepresentable.
3. **Household scoping is in the id.** `clientUserId` is inside the name, so one client's id never
   recomputes for another. That is what lets §4 of the API define "unknown alert for this client"
   without a stored row.

**Precedent, not invention.** `PortfolioIds` in middleware already does UUIDv5 with a kind prefix for
the same problem — projected rows whose ids appear in client-held deep links — and this reuses the
shape and the namespace discipline. Two packs must never share a namespace: a name that collides in
one space would then collide in both.

**Changing the namespace re-keys every alert at once** — every id a client holds stops resolving, so
every dismiss answers 404 and every list row re-mounts. It is a decision with a migration story, never
a refactor.

---

## 4. Sort and badge

- List sort: `severity` (critical → warning → info), then `createdAt` descending.
- Third key, so the order is deterministic: `id` ascending. Two alerts of one type routinely share a
  severity and a `createdAt` — five missing fields carry the same profile sync stamp — and the reads
  behind them guarantee no ordering, so without a tie-break a list can reorder between two identical
  polls. A list whose rows move for no reason reads to a client as the app losing its place.
- `notificationSummary.totalOpenCount` = count of alerts with `status = open` in the returned set.
- Emitted severities: `linked_account_broken` is `warning`; `missing_required_field` and
  `profile_proposal_decided` are `info`. `critical` is reserved and unused — no V1 type is a condition
  a client must act on within a day. This puts the broken connection above the two informational types
  in the sort, which is the ordering **AR-10**'s "lower priority than **AR-05**–**AR-07**" implies for
  the set as a whole.
- *Amended 2026-09-15:* `insight_published` and `document_uploaded` are `info`.
  `totalOpenCount` counts them like any other open alert.

### 4.1 Home carries the action types — 2026-10-30

`actionRequired` on `GET /api/v1/home` is the open set above **filtered to the action types**: every
type that is not an arrival (§2.2). Today that is `linked_account_broken`, `missing_required_field`,
`profile_proposal_decided` and `planning_update`. It is defined as the complement of the arrival types,
not as a list of its own, so a new type reaches Home unless it is decided to be an arrival.

- Same sort as the full list; empty slice → `actionRequired` omitted.
- `notificationSummary` on `/home` is the summary of the **full** set, so the badge still equals
  `GET /api/v1/alerts`, and Home's list is a subset of both
  ([NFR-02](/05-specs/10-alerts/02-specify/#non-functional-requirements)).

---

## 5. Persistence (implementation)

| Approach | Must types | Notes |
|---|---|---|
| Virtual at read time | Preferred | No SF `Client_Alert__c` rows required for Must types this delivery |
| Persisted rows | Optional | Required before advisor-authored custom tasks ([ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)) |

Dismiss state may be stored in middleware even when the alerts themselves are virtual.

### 5.1 Where dismiss state lives — 2026-09-12

`profile_proposal_decided` is dismissible (**AR-07**) and its dismiss state is
**`ProfileProposal.DecisionSeenAt`** — a column that already exists, already means "the client has
seen this decision", and is already stamped by **C-25** when the client opens the decision detail.

Dismiss and view therefore write the same fact, which is why **AR-07** can name them in one sentence,
and why honouring the contracted dismiss route needs **no alert table**. Three properties follow:

- **Idempotent by construction.** A stamped decision stops being unread, so the alert stops being
  derived and a second dismiss answers `404` rather than writing a later timestamp over the audit
  trail.
- **Per decision, not per client.** **C-25**'s "a newer decision does not overwrite an unread earlier
  decision" is true because they are separate rows stamped separately.
- **Reading the alert list does not dismiss anything.** Serving the decision *detail* is viewing it;
  listing the Action Required item is not. A list that cleared what it listed would empty the badge
  the moment the client glanced at Home.

`planning_update`'s dismiss state, if **AR-10** is ever built, still needs a store of its own — there
is no existing column that means "this client acknowledged this plan version".

The other two Must types are **not** dismissible and answer `409`. A broken connection and an empty
required field are conditions in upstream data; a dismiss would have to store a suppression that the
next sync could not clear, which is the persisted model ADR-036 defers.

*Added 2026-09-15:* both arrival types are dismissible — it is the only resolution they have, since nothing
upstream ever clears them. `insight_published`'s dismiss state is `ClientUser.insights_seen_at`;
`document_uploaded`'s was `documents_seen_at` and, *since 2026-10-27*, is one `ClientDocumentSeen` row per
person and document ([data-model §5.3](/03-data/data-model/)), the same row opening the document
writes. Still no alert table.

---

## 6. Done when

- [x] All Must rules implemented against fixtures or sandbox upstreams  
- [x] Badge count matches open list ([NFR-02](/05-specs/10-alerts/02-specify/#non-functional-requirements))  
- [x] Feature-flag gating verified per type  
