---
title: "E10 Action Required — Specification"
---

> Scope: Bell badge and Home Action Required list for concrete client tasks; middleware-computed alerts with deep links into domain packs.  
> Source trail: Workshop 3 · Requirements draft (external) · [data-model.md §8](/03-data/data-model/) · [ADR-016](/01-constitution/constitution/#adr-016--v1-action-required--concrete-items-only) · [ADR-032](/01-constitution/constitution/#adr-032--push-notifications-scope) · [ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)
> Spec version: 1.0.2 · Last updated: September 12, 2026 (December 4, recorded: [ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push) arrival alerts **AR-15** / **AR-16** of September 15, per document October 27, Home action types October 30, unreleased — see [CHANGELOG](/05-specs/10-alerts/changelog/))  
> Discovery package: [01-overview.md](/05-specs/10-alerts/01-overview/) (constraints, acceptance demo)  
> Delivery rules: [AGENTS.md](/agents/)

Client-facing label: **Action Required**. Backend entity and API: `Alert`. Pack title: **Alerts & Action Required**.

Stories carry MoSCoW tags; definitions in [specs README](/05-specs/readme/#moscow). Story bodies follow the index order. Each story is independently deliverable; **Depends on** does not expand acceptance. Client acceptance demo: [01-overview.md §8](/05-specs/10-alerts/01-overview/#8-acceptance-demo).

Contracts: [OpenAPI](/05-specs/10-alerts/05-contracts/openapi/) is the machine-readable API source; this document defines behaviour. Computation rules: [computation.md](/05-specs/10-alerts/05-contracts/computation/). ---

## Non-functional requirements

| ID | Requirement |
|:---|:---|
| NFR-01 | Open alerts and badge count return within **1 second** p95 when middleware cache is warm. |
| NFR-02 | Badge count equals the number of open alerts with `status = open` — same set as Home **Action Required**. *Amended 2026-10-30 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* the badge equals the `GET /api/v1/alerts` list, arrivals included. Home **Action Required** is the action-type subset of that set (**AR-02**), so it can hold fewer rows than the badge counts. |
| NFR-03 | Alerts are computed in middleware from synced upstream data — not fabricated on device. |
| NFR-04 | Alert list and badge refresh after middleware sync, login, and Home pull-to-refresh without app reinstall. |
| NFR-05 | Only concrete, actionable alert types from **Must** stories, plus **Should** types when those stories ship (**AR-06**, **AR-10**) — no placeholder or marketing tasks. *Amended 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* plus the two **arrival** types (**AR-15**, **AR-16**). They report something real that arrived and are `info`; they are not tasks, and since 2026-10-30 they are not on Home. |

---

## Story index

| ID | Actor | Story | MoSCoW | Cost |
|:---|:---|:---|:---|---:|
| [AR-01](#ar-01--see-the-notification-badge) | Client | See the notification badge | Must | 1 |
| [AR-02](#ar-02--see-action-required-on-home) | Client | See Action Required on Home | Must | 2 |
| [AR-03](#ar-03--open-the-right-screen-from-an-alert) | Client | Open the right screen from an alert | Must | 2 |
| [AR-04](#ar-04--sign-a-document-waiting-for-my-signature) | Client | Sign a document waiting for my signature | Won't | 2 |
| [AR-05](#ar-05--fix-a-broken-account-connection) | Client | Fix a broken account connection | Must | 2 |
| [AR-07](#ar-07--see-my-profile-proposal-decision) | Client | See my profile proposal decision | Must | 1 |
| [AR-08](#ar-08--see-alerts-clear-when-i-complete-them) | Client | See alerts clear when I complete them | Must | 4 |
| [AR-09](#ar-09--see-new-alerts-after-data-sync) | Client | See new alerts after data sync | Must | 3 |
| [AR-15](#ar-15--see-newly-published-insights) | Client | See newly published insights *(added 2026-09-15)* | Must | — |
| [AR-16](#ar-16--see-a-new-document-in-my-vault) | Client | See a new document in my vault *(added 2026-09-15)* | Must | — |
| [AR-06](#ar-06--complete-missing-profile-information) | Client | Complete missing profile information | Should | 2 |
| [AR-10](#ar-10--see-a-planning-update-notice) | Client | See a planning update notice | Should | 2 |
| [AR-11](#ar-11--use-goal-based-to-do-lists) | Client | Use goal-based to-do lists | Won't | 12 |
| [AR-12](#ar-12--see-advisor-activity-feed-alerts) | Client | See advisor activity feed alerts | Won't | 5 |
| [AR-13](#ar-13--see-money-movement-alerts) | Client | See money-movement alerts | Won't | 8 |
| [AR-14](#ar-14--receive-os-push-notifications) | Client | Receive OS push notifications | Won't | 2 |

Won't Cost **2** on **AR-14** is incremental domain wiring on platform push (**C-16**); see [Cost](/05-specs/readme/#cost).

---

## User stories

### AR-01 — See the notification badge

MoSCoW: Must  
As a client anywhere in the app  
I want a notification bell with a badge count  
So that I know something needs my attention without opening Home.

Expected behavior:

- Bell appears in the app header.
- Badge shows `notificationSummary.totalOpenCount` — count of open alerts only.
- Badge hidden when `totalOpenCount` is 0.
- Tapping the bell navigates to Home scrolled to the **Action Required** section (same open items as **AR-02**).

Error and edge cases:

- No open alerts — badge hidden; not an error.

Integrations
- `notificationSummary` on `GET /api/v1/me` and `GET /api/v1/home` ([openapi.yaml](/05-specs/10-alerts/05-contracts/openapi/)).

> **Note 2026-09-12.** Both routes now carry it, from the same derivation as `GET /api/v1/alerts`, so
> the three cannot disagree (**NFR-02**). `/me` carries it on the strength of this story and
> [data-model.md §12.1](/03-data/data-model/); E02's own `MeResponse` schema does not list the
> field, which is an amendment owed against that pack rather than a gap here.

> **Note 2026-10-30.** `totalOpenCount` counts every open alert, the **AR-15** / **AR-16** arrivals
> included, while Home's **Action Required** now carries only the action types (**AR-02**). Wherever the
> bell leads, that screen has to show the full `GET /api/v1/alerts` list, or the badge counts rows the
> client cannot find.

---

### AR-02 — See Action Required on Home

MoSCoW: Must  
As a client on Home  
I want an Action Required section listing my pending tasks  
So that I can complete them in one place.

Expected behavior:

- Section title: **Action Required**.
- Lists open alerts from `GET /api/v1/alerts` or embedded `actionRequired` on `GET /api/v1/home`.
- Each row includes: `id`, `alertType`, `title`, `message`, `actionLabel`, optional `severity` (`info` | `warning` | `critical`).
- Sorted by severity descending, then `createdAt` descending.
- Empty state when no open alerts: section shows **You're all caught up** — not an error.
- Only alert types defined in **AR-05** and **AR-07** (and **AR-06** / **AR-10** when those stories ship) appear.
- *Amended 2026-10-30 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* middleware enforces the line above. `actionRequired` on `GET /api/v1/home` is the **action-type slice** of the open alerts: `linked_account_broken`, `missing_required_field`, `profile_proposal_decided`, `planning_update` — every type that is not an arrival. `insight_published` (**AR-15**) and `document_uploaded` (**AR-16**) are served by `GET /api/v1/alerts` only and still count in `notificationSummary.totalOpenCount`. With no action-type alert open, `actionRequired` is omitted and the section shows the empty state.

Error and edge cases:

- Upstream sync stale — list reflects last middleware computation; refresh on pull-to-refresh.

Integrations
- [computation.md](/05-specs/10-alerts/05-contracts/computation/).

---

### AR-03 — Open the right screen from an alert

MoSCoW: Must  
As a client tapping an Action Required row  
I want to land on the screen where I can fix the issue  
So that I do not hunt through the app.

Expected behavior:

- Each alert includes `actionDeepLink` — in-app route the client navigates to on row tap.
- Deep links by `alertType`:

| `alertType` | Destination |
|---|---|
| `linked_account_broken` | Planning → linked accounts → relink ([PL-09](/05-specs/08-planning/02-specify/#pl-09--relink-broken-account)) |
| `missing_required_field` | Profile → missing-field form ([C-08](/05-specs/02-users/02-specify/#c-08--complete-missing-required-profile-fields)) |
| `profile_proposal_decided` | Profile hub / decision detail ([C-25](/05-specs/02-users/02-specify/#c-25--see-profile-proposal-decision)) |
| `planning_update` | Planning → overview |

- When `relatedEntityId` is present, destination opens that entity in context (the related document, account, or proposal identified by the id).

> **Amended 2026-09-12 — `relatedEntityId` is a string, not a UUID.** The contract declared
> `format: uuid` and two of the three emitted types cannot satisfy it: `linked_account_broken` keys on
> the eMoney external id of the account and `missing_required_field` on the logical field name. A
> strict client would have rejected valid rows. The per-type key and the in-app route syntax are both
> tabled in [openapi.yaml](/05-specs/10-alerts/05-contracts/openapi/); the routes are middleware-chosen and owed a
> confirmation from the mobile team, since this story names destinations in prose and no contract gave
> a syntax. Destinations themselves are unchanged.

Error and edge cases:

- Underlying issue already resolved — alert absent on next fetch; navigation shows empty or resolved context.

Integrations
- Deep-link destinations are owned by the destination packs cited in the table above.
- Alert type emission and resolution rules: [computation.md](/05-specs/10-alerts/05-contracts/computation/).
- No upstream write from this story — navigation only.

---

### AR-04 — Sign a document waiting for my signature

MoSCoW: Won't — DocuSign and interim signing removed from V1. The `document_signature_pending` alert type is not emitted, and the screen it deep-linked to ([DOC-03](/05-specs/09-documents/02-specify/)) is Won't.

---

### AR-05 — Fix a broken account connection

MoSCoW: Must  
As a client with a broken eMoney aggregation link  
I want an Action Required item prompting me to relink  
So that my plan data stays accurate.

Expected behavior:

- Alert type: `linked_account_broken`.
- Created when a client-linked account has `connectionStatus = broken`.
- Shown only when `planning_enabled` and `planning_linked_accounts` are true.
- Row `actionLabel`: **Relink**.
- Resolves when connection status returns to `connected` — and, more generally, whenever it stops being
  `broken`, since `broken` is the only status that emits. A row that moves to `pending` while the client
  re-authenticates raises no item and raises it again if the relink fails.
- Counted in bell badge.

Error and edge cases:

- `planning_enabled` or `planning_linked_accounts` false — alert not emitted.

Integrations
- eMoney linked accounts via Salesforce ([08-planning/salesforce.md](/05-specs/08-planning/05-contracts/salesforce/)).

---

### AR-06 — Complete missing profile information

MoSCoW: Should  
As a client with required Person Account fields missing  
I want an Action Required item for each gap  
So that my advisor has accurate records.

Depends on: [C-08](/05-specs/02-users/02-specify/#c-08--complete-missing-required-profile-fields) (same MoSCoW — Should).

Expected behavior:

- Alert type: `missing_required_field`.
- Created when the authenticated user's Person Account is missing any of: phone (`PersonMobilePhone` or `Phone` — the phone requirement is satisfied when either field has a value), mailing street, city, state, postal code. **Birthdate is not evaluated** — it is not held ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)), so a field the client cannot see is never reported to them as missing, and the alert would have no form to deep-link into ([C-08](/05-specs/02-users/02-specify/#c-08--complete-missing-required-profile-fields)).
- Message is client-safe (**Complete your phone number** — not Salesforce API names).
- Row `actionLabel`: **Update**.
- Submit on missing-field form creates `Mobile_Profile_Proposal__c` for staff review ([C-08](/05-specs/02-users/02-specify/#c-08--complete-missing-required-profile-fields), [A-09](/05-specs/02-users/02-specify/)).
- Resolves when required fields are populated in Salesforce after approval and synced to middleware.
- Counted in bell badge.

Error and edge cases:

- Proposal pending staff review — alert remains until fields are approved and synced.

Integrations
- Salesforce Person Account ([02-users/02-specify.md](/05-specs/02-users/02-specify/)).

---

### AR-07 — See my profile proposal decision

MoSCoW: Must  
As a client whose profile change was reviewed  
I want an Action Required item with the outcome  
So that I know whether my proposal was approved or rejected.

Expected behavior:

- Alert type: `profile_proposal_decided`.
- Created when staff completes approve or reject on a profile proposal ([A-09](/05-specs/02-users/02-specify/)).
- Message states approved or rejected; includes reviewer note when present and client-safe.
- Row `actionLabel`: **View**.
- Resolves when the client dismisses the alert or views the decision detail ([C-25](/05-specs/02-users/02-specify/#c-25--see-profile-proposal-decision)).
- One item per decision — a newer decision does not clear an unread earlier one ([C-25](/05-specs/02-users/02-specify/#c-25--see-profile-proposal-decision)).
- Counted in bell badge while open.

> **Clarified 2026-09-12 — this type is dismissible.** The resolve bullet above and the dismiss
> operation in [openapi.yaml](/05-specs/10-alerts/05-contracts/openapi/) contradicted each other: the contract said
> "Must-type alerts resolve only when upstream condition clears" and gave `409` for anything else,
> which cannot hold for a Must type whose own story names dismissal. This story wins on behaviour
> ([AGENTS.md](/agents/) precedence), the OpenAPI rule is now stated per type rather than per
> MoSCoW tag, and both paths write the one stamp that already records "the client has seen this
> decision" — so nothing is stored that was not stored before ([ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model),
> [computation.md §5.1](/05-specs/10-alerts/05-contracts/computation/)). Client-facing behaviour is unchanged.

Error and edge cases:

- Note absent — message shows outcome only.
- Dismissing the same item twice — the second call reports the item as unknown; the first one resolved
  it. Not an error state the client needs to show.
- A supersede is not a decision — a proposal the client replaced themselves raises no item, because
  nobody reviewed it.

Integrations
- `Mobile_Profile_Proposal__c` workflow ([02-users/02-specify.md](/05-specs/02-users/02-specify/)).

---

### AR-08 — See alerts clear when I complete them

MoSCoW: Must  
As a client who fixed an underlying issue  
I want the Action Required item and bell badge to update  
So that I am not nagged for completed work.

Expected behavior:

- Middleware recomputes alerts on sync, login, and screen refresh.
- Alert `status` transitions: `open` → `resolved` when source condition clears.
- Dismissible alerts (**AR-07**, and **AR-10** when it ships) transition `open` → `dismissed` when the
  client dismisses. Every other type clears only when its condition clears.
- Badge count decrements on next `/me` or `/home` fetch after resolution.

> **Note 2026-09-12.** These transitions are descriptive, not stored. Alerts are derived on each read
> ([ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)), so an item
> "becomes resolved" by ceasing to be emitted — there is no row whose `status` changes, and the API
> carries no `status` field. The observable behaviour is the one this story describes: the item leaves
> the list and the badge on the next fetch.

Error and edge cases:

- Brief lag after upstream fix until next sync — acceptable on daily cadence; pull-to-refresh accelerates.

Integrations
- [computation.md](/05-specs/10-alerts/05-contracts/computation/).

---

### AR-09 — See new alerts after data sync

MoSCoW: Must  
As a client  
I want new Action Required items after the daily data sync  
So that tasks my advisory team created show up without reinstalling the app.

Expected behavior:

- Alerts derived from middleware cache (Salesforce, vault, eMoney linked accounts) — not computed on device.
- New open alerts appear after `SFSyncBatch` or domain-specific refresh completes.
- Home pull-to-refresh triggers alert recomputation.

Error and edge cases:

- Sync failure — prior alert set retained; no fabricated alerts.

Integrations
- [computation.md](/05-specs/10-alerts/05-contracts/computation/) · daily sync ([data-model.md §10](/03-data/data-model/)).

---

### AR-15 — See newly published insights

*Added 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)); recorded 2026-12-04.*

MoSCoW: Must  
As a client  
I want to see on the bell that my firm has published something new  
So that I read it without checking Insights every day.

Expected behavior:

- One `insight_published` alert per client, never one per article, while at least one published article is newer than the client's Insights mark. The row names the count.
- The mark is the newest article on the first page of **IC-01** the client opened — the article's publish time, not the clock. Before the client ever opens Insights, the mark is the client's activation, so a new client is not told about the back catalogue.
- Row `actionLabel`: **Read**. Deep link: the Insights list (`onepoint://insights`). `severity` is `info`. `createdAt` is the publish time of the newest unseen article.
- Resolves when the client opens the first page of **IC-01** or dismisses the row. Both move the same mark.
- Emitted only when `insights_enabled` is true. Retired articles do not count.

Error and edge cases:

- Insights list empty, or opened on a later page only — the mark does not move.
- The Home insights preview (**IC-02**) does not move the mark; nor does reading the alert list.
- Impersonation — an advisor opening the client's Insights does not move the client's mark.
- A dismissed row comes back, under the same `id`, when the firm publishes again.

Integrations
- [computation.md §2.2](/05-specs/10-alerts/05-contracts/computation/) · `ClientUser.insights_seen_at` ([data-model.md §1.2](/03-data/data-model/)).
- OS push for new insights stays **IC-04**, Won't ([ADR-032](/01-constitution/constitution/#adr-032--push-notifications-scope)).

---

### AR-16 — See a new document in my vault

*Added 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)); recorded 2026-12-04.*

MoSCoW: Must  
As a client  
I want to see on the bell that a document has been added to my vault  
So that I do not miss statements and reports my advisory team shares.

Expected behavior:

- One `document_uploaded` alert per client while at least one document newer than the client's Documents mark is in the vault. The row names the count.
- The mark moves when the client opens **DOC-02**. Before the first open, the mark is the client's activation.
- Row `actionLabel`: **View**. Deep link: the Documents list. `severity` is `info`.
- Resolves when the client opens **DOC-02** or dismisses the row.
- Emitted only when `documents_enabled` is true.
- *Amended 2026-10-27:* **one alert per document**, not one per client. Each row's `relatedEntityId` is the document id, its deep link `onepoint://documents/{id}`, its title **New document in your vault**, its message the document's name, and its `createdAt` the document's `uploadedAt`.
- *Amended 2026-10-27:* each row resolves **per person and per document**: when the client opens that document (the app calls `POST /api/v1/documents/{id}/seen`, [09-documents](/05-specs/09-documents/05-contracts/openapi/)) or dismisses that row. Both write the same seen record. Opening **DOC-02** no longer resolves anything.
- *Amended 2026-10-27:* the Documents mark is no longer moved. It stays as the floor: a document it already marks as seen is not announced again.
- *Amended 2026-10-30:* not on Home **Action Required** (**AR-02**); on the bell and the full alert list only.

Error and edge cases:

- Not emitted for the client's own **DOC-06** uploads, archived documents (**DOC-04**), or documents whose uploader the vault did not report — those count as the client's own, the same default **DOC-02** applies.
- The **DOC-04** archive list does not move the mark; nor does reading the alert list.
- Impersonation — an advisor opening the client's documents does not resolve the client's alerts. *Amended 2026-10-27:* `seen` under impersonation answers `403`.
- *Amended 2026-10-27:* a document removed from the vault drops its row; a dismiss that arrives after the removal answers `404`.

Integrations
- [computation.md §2.2](/05-specs/10-alerts/05-contracts/computation/) · `ClientUser.documents_seen_at` and, since 2026-10-27, `ClientDocumentSeen` ([data-model.md §1.2, §5.3](/03-data/data-model/)).
- OS push for new documents stays **DOC-10**, Won't ([ADR-032](/01-constitution/constitution/#adr-032--push-notifications-scope)).

---

### AR-10 — See a planning update notice

MoSCoW: Should
As a client with planning enabled  
I want an informational notice when eMoney plan data changes  
So that I am aware updates affect what I see.

Expected behavior:

- Alert type: `planning_update`.
- Created when eMoney plan `asOf` changes since the client's last acknowledged sync.
- Informational — dismissible; `actionLabel` optional.
- Shown only when `planning_enabled` is true.
- Lower priority than **AR-05**–**AR-07** in sort order.
- Does not block other alerts.

Error and edge cases:

- Client dismisses — `status` becomes `dismissed`; not recreated until next plan `asOf` change.

> **Not built 2026-09-12 — the trigger has no source.** "Created when eMoney plan `asOf` changes since
> the client's last acknowledged sync" needs a plan-level `asOf` to compare, and the eMoney `Plan`
> middleware reads does not carry one. The available substitute is the nightly sync timestamp, which
> changes on every pass whether or not the plan did — so the notice would fire daily with nothing
> behind it, which is the placeholder task **NFR-05** rules out and the fastest way to teach a client
> to ignore the bell. The story stands; it needs a trigger from discovery, and the alert type stays
> declared-but-not-emitted in the contract so clients tolerate its absence.

Integrations
- eMoney plan sync via Salesforce ([08-planning/salesforce.md](/05-specs/08-planning/05-contracts/salesforce/)).

---

### AR-11 — Use goal-based to-do lists

MoSCoW: Won't

---

### AR-12 — See advisor activity feed alerts

MoSCoW: Won't

---

### AR-13 — See money-movement alerts

MoSCoW: Won't

---

### AR-14 — Receive OS push notifications

MoSCoW: Won't
