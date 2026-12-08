---
title: "E07 Portfolio — Package Changelog"
---

## Unreleased — UMA sleeves as accounts, 2026-12-08

**Behaviour change; no contract shape change.** Rules in [02-specify.md UMA registrations and sleeves](/05-specs/07-portfolio/02-specify/#uma-registrations-and-sleeves);
notes in P-02 to P-06. Task OP-120 (*"Show UMA sleeves separately, rolled up to the registration"*), decided 2026-12-08.

**Why.** An interim decision of 2026-10-27, never recorded in this bundle, folded a UMA's sleeves into its custodial
account and showed one account. Salesforce sends the sleeves but not the custodial account, so folding moved the money
onto an account no Salesforce row names. On a production household (Orion 15745, reported 2026-12-04) 3.3M of 5.3M was
left out, the sleeve rows showed no holdings or allocation, and the household allocation was refused.

- **Each sleeve is an account**, with its own holdings, allocation, returns and value chart, linked by
  `orionAccountExternalId` like any account. Nothing is merged across sleeves (P-06).
- **The custodial account is never shown** (Orion `sleeveType` *Custodial account*), even when Salesforce sends it:
  not listed (P-03), a 404 on every per-account route (P-04).
- **No sleeve is filtered by its kind.** Distribution sleeves, income sweeps and others are shown when Salesforce sends
  them; which sleeves a client sees is Salesforce's choice of rows (ADR-064).
- **Display name of an account Orion manages under a model is Orion's `modelName`**; otherwise the Salesforce name
  (P-03, P-04). Salesforce names all sleeves of a UMA alike.
- **A registration's name is its type** (*Individual*, *IRA*, *Beneficiary IRA*), not the client's name, which is what
  Orion's `registrationName` carries. This was wrong before this change too.
- **Household allocation is the sum of the visible accounts' slices** (P-02), not Orion's rollup for the whole Orion
  household. An Orion account no visible account links to no longer makes the household allocation `unavailable`.
- **A registration's return stays Orion's for the whole registration**; it is not computed from its sleeves (P-05).
- **Grouping by registration uses the existing `registrationId`.** No field is added, so OpenAPI 2.1.0 is unchanged in
  shape; only the descriptions of `RegistrationSummary.name`, `FinancialAccountSummary.displayName` and the household
  allocation level now say where the values come from.
- **Unchanged:** the masked account number, as Salesforce sends it, even where the source number carries a suffix.
- **Superseded:** the folded custodial `YTD` exception recorded 2026-12-07 and 2026-12-08 under the performance source
  entry below, and the "one exception to no fallback between sources" with it.
- **Refused returns stay per account and registration** (recorded 2026-12-07 below). On staging one distribution sleeve
  and one ordinary account always answer on another `calculatedPerformanceOptionId` than the configured basis; what
  that offset means is an open question for Orion.
- **What the app shows for a UMA.** As many accounts as Salesforce sends sleeves, grouped under one registration by
  `registrationId`. A cash sleeve reads 100% Cash when Orion holds its positions, and `unavailable` when Orion holds
  none, whatever balance Salesforce gives it.

## Unreleased — performance source setting; Last Year from Orion, 2026-12-04

**Behaviour change; no contract change.** Rules in [02-specify.md P-05](/05-specs/07-portfolio/02-specify/#p-05--see-portfolio-and-account-performance).

**Authority: the client meeting of 2026-12-02** (Fathom notes, mailed the same day). The Fathom notes read: *"The 'Last Year
Performance' graph is empty. Salesforce only provides 'last 12 months' data, while the requirement is for
the previous calendar year. Ingsoftware will update the graph to pull data directly from Orion."* The
attendees also agreed that both periods come from Orion by default, with Salesforce kept as a configured
alternative.

- **`LAST_YEAR` is the previous calendar year: confirmed.** It was an assumption with an open item since
  1.1.0. That item is closed in [01-overview.md §9](/05-specs/07-portfolio/01-overview/#open-items).
- **Why the change.** For a household whose accounts are Salesforce's (Salesforce is the base under ADR-064),
  the build served Salesforce's YTD and **no** `LAST_YEAR` at any level. Salesforce has no
  prior-calendar-year figure (its `oneYear` is a rolling twelve months). Orion's figures, which the pull
  already fetched for all three levels, were discarded. So the Last Year bar of P-11 was missing for
  practically every client.
- **New setting `Portfolio__PerformanceSource`: `Orion` (default) or `Salesforce`.** It names one system
  for **both** periods at every level, so the two P-11 bars never come from two systems.
  - `Orion`: both periods from Orion. On Salesforce account rows the figures are attached through
    `orionAccountExternalId`.
  - `Salesforce`: today's behaviour, where YTD is Salesforce's and `LAST_YEAR` is `unavailable` - except
    a household Salesforce sends no account for, whose returns are Orion's under either value: Salesforce's
    household YTD for it, shown before, is not.
- **No fallback between sources.** Under `Orion`, an account with no Orion figure is `unavailable` even
  when Salesforce has a YTD for it.
- **A change of the setting** takes effect after a restart, at each household's next portfolio sync. The
  other source's figures are then removed.
- P-05's clause *"if Orion does not in fact serve performance, it falls back to Salesforce"* is now
  answered: Orion serves it, and the fallback is the setting.
- **The YTD bar also moves to Orion by default**, as agreed at the meeting. Until now it was Salesforce's
  on Salesforce-based households, so the YTD return a client sees can change at the first sync after
  release.
- *Recorded 2026-12-07* (middleware PR #40 review), as P-05 notes: returns Orion answers on the wrong
  calculation basis keep the last returns of that household, account or registration alone, as a sync
  Orion did not answer; and a household Salesforce sends no account for keeps its Orion portfolio and
  returns until Orion answers, with an Orion id of its own; is emptied when Orion answers but cannot
  complete it, or without one; and on the sync it loses the Salesforce accounts it had, its accounts,
  holdings and returns go, as before (a household return refused for its basis keeps its last, if Orion wrote it). Under `Salesforce`, `LAST_YEAR` and registration returns are still Orion's for such a household, and a folded custodial `YTD` is Orion's under either source. Never returns beside an emptied account list.
  *(The folded custodial `YTD`: superseded 2026-12-08 — UMA sleeves as accounts, above.)*
- *Recorded 2026-12-07* (middleware PR #40 review), as P-05 notes: under `Salesforce` a custodial account
  a UMA registration's sleeves fold into keeps Orion's registration YTD, labelled Orion, as before this
  release - the one exception to no fallback between sources.
  *(superseded 2026-12-08 — UMA sleeves as accounts, above: nothing is folded, so there is no such exception.)*

## Unreleased — replaced P-07 text restored, 2026-12-04

**Editorial; no behaviour or contract change.** The Home portfolio summary change (2026-11-09)
reworded three P-07 lines in place. The original wording is back, each line followed by an
*Amended 2026-11-09* note saying it covers the allocation and that the summary has its own rules.
The E04 overview's "Portfolio allocation teaser" row is restored the same way.

## Unreleased — several Orion households per household, 2026-12-02

**One OnePoint household is one or more Orion households — its client entities.** Salesforce now sends
`person-details.orionHouseholdIds`, a list, and has removed `orionHouseholdId`, which carried one id
from the wrong field. A client usually has one to three Orion households, sometimes a dozen.
Rules in [02-specify.md Several Orion households](/05-specs/07-portfolio/02-specify/#several-orion-households-client-entities).

- **The household's Orion figures are one calculation over all of them.** Its return (P-05, P-11, where
  Orion supplies it) and its value chart come from one Orion `Reporting/Scope` call over every id,
  which Orion computes as one portfolio ([orion.md §4](/04-integrations/orion/#4-data-flow)).
  Before, the middleware asked per Orion household: with several, it kept the first household return it
  met and drew no value chart at all.
- **Verified on Orion staging, 2026-12-02,** on 10824 + 26102 and on 13032 + 36872 (every id of one
  sandbox household): the combined call's market values and cash flows equal the sum of the
  per-household answers, and its IRR is one return for the whole, not either household's. An Orion
  household with no value on a date (36872 before it held anything) simply adds nothing to that date.
- **An Orion household Orion does not know** (31072 of the sandbox test household, on staging) fails
  the whole Orion call. The household return and value chart are then `unavailable` (NFR-03), never
  computed over part of the money; everything per registration and account is still shown.
- **Added 2026-12-03, from the middleware review:** an element Salesforce sends that is not an Orion
  id is treated the same way (dropped, household return and value chart `unavailable`;
  data-model §1.1 `orion_household_ids_incomplete`), so a malformed id cannot shrink the household
  to part of its money. And when Orion knows **none** of a household's Orion households, nothing from
  Orion is shown for it rather than the last projection — Orion *not answering* still keeps it.
- **Added 2026-12-04, from the review of middleware PR #37:** "does not know" is only Orion's own
  *Object does not exist* page; any other failure (5xx, timeout, a 404 without that page) is *not
  answered*, and then the household keeps its whole last projection — nothing is computed over the
  Orion households that did answer. "Knows none" means every one answered *Object does not exist*.
  The household **allocation** is `unavailable` whenever the household return and chart are. A
  household with no Salesforce accounts and not every Orion household known is left as it was. And
  data-model §1.1: when `person-details` does not carry `orionHouseholdIds` at all, the stored list
  is kept (the single `orionHouseholdId`, if sent, stands in), so a field not yet deployed cannot
  unlink every household; the old column stays for one release.
- **Added 2026-12-04, from the approval of middleware PR #37:** a pass in which Orion knows **no** id it
  was asked about clears nothing and raises an error (Orion pointed at the wrong environment or firm,
  not every household gone). And `orionHouseholdIds: null` is *not said*, like the field missing; only
  `[]` is "none", which is what Salesforce sends (sandbox, 2026-12-03).
- Registrations, accounts and holdings are unchanged: each belongs to one Orion household.
- **No response shape changes; OpenAPI is unchanged.**

Supersedes the household-key paragraph of the 2026-10-28 entry below.

## Unreleased

**2026-11-09 — Source and As of under every portfolio widget (spec 1.2.0, contract 2.1.0).** Rules in
[02-specify.md Source and As of](/05-specs/07-portfolio/02-specify/#source-and-as-of).

- **`sourceLabel` on every payload, required.** The household summary takes Callaway's new
  `portfolio.dataSource` as sent (default `Orion` when absent or blank, applied by the middleware at
  answer time). Everything the Orion sync pulls is always `Orion`. P-03 and P-04 no longer fix the label
  in the story text.
- **Date (behaviour change).** A household whose Salesforce performance block has no `asOf` was skipped
  and answered `503`/`404`; it is now served, dated by its last sync. `performance.asOf` is kept as
  given when present, even when old. NFR-02 now names both rules.
- **Registration tier and value history declared.** The middleware has served
  `GET /portfolio/registrations/{registrationId}`, `level=registration` + `registrationId` on allocation
  and performance, `registrationId` on `FinancialAccountSummary`, and `GET /portfolio/value-history`
  since late September / October. That is code ahead of contract; 2.1.0 writes the shapes down so the
  `sourceLabel` change can cover them. **Their stories are still owed** in 02-specify.md: the contract
  describes what is served, not yet what was agreed.

**2026-11-03 — Home carries the household summary (P-07).** The Home screen called both `GET /home` and
`GET /portfolio/summary`. `GET /home` now also serves `portfolioSummary`, in the P-01 shape and under
P-01's rules, independent of allocation. It is omitted when portfolio is disabled, the household has
never been synced, or it has no accounts ([data-model.md §12.2](/03-data/data-model/)). P-01 and
its route are unchanged. Additive: no existing client breaks.
## Unreleased — 2026-10-28

**The Orion pull is keyed on `ClientAccount.orion_household_id`**, delivered by Salesforce as
`person-details.orionHouseholdId` ([orion.md §4](/04-integrations/orion/#4-data-flow)). It
replaces the plan to resolve each Client Entity's Orion household through Orion itself. A household
with a null id gets the Salesforce portfolio only; an id two households share is withheld from both.

**Salesforce owns the account rows; Orion attaches to them.** Accounts, balances, P-01's headline and
P-05's YTD come from `/mobile/v1/financial-accounts`. Orion's holdings (P-06) and allocation (P-02)
are placed under the Salesforce account whose `orionAccountExternalId` names the Orion account. No
response shape changes; OpenAPI is unchanged.

**Open, for P-05:** performance is Salesforce's on such a household, and Salesforce carries no
`LAST_YEAR` and no chart series — so P-05's second bar and P-11's points are `unavailable` there until
it is decided whether Orion supplies those two alongside Salesforce's YTD.

## 1.1.2 — 2026-09-12

**The deprecated 1.0.0 performance path is deleted.** 1.1.0 added
`GET /api/v1/portfolio/performance?level=household|account` and kept
`GET /api/v1/portfolio/accounts/{accountId}/performance` beside it, marked `deprecated: true`, on the
reasoning that withdrawing a path is a breaking change owed a deprecation window. The path is now
**gone from the contract**. **P-05** is unchanged — same levels, same two timeframes, same
`PerformanceResponse`. What is withdrawn is a second spelling of one operation.

### Why

This is [1.1.1](#111--2026-09-12)'s argument applied to a path instead of a member, and it is the
same three points:

**1. A deprecation window needs a consumer, and there is none.** No client has called this API. The
mobile app is not in production — no store release, no Azure deployment — and the middleware Swagger
is read by the two teams building against it, not by a shipped binary. The coordinated-deploy cost
the window exists to spare is not being incurred by anyone.

**2. Two paths that must never disagree are a maintenance liability.** Both routes ran the same
service call, so the only way they could ever differ was by someone editing one of them. A duplicate
that is correct only by discipline is worth less than the deploy it was protecting.

**3. `deprecated: true` reads as unfinished, not as withdrawn.** The same failure mode 1.1.1 names
for a permanently `unavailable` member: a declared operation invites being kept working. Within one
week this repository built the class dimension once and had it reverted, on exactly that signal.

### What changed

| # | Change | Where |
|---|---|---|
| 1 | **`GET /api/v1/portfolio/accounts/{accountId}/performance` deleted.** Not deprecated — absent. Account performance is `GET /portfolio/performance?level=account&accountId=...` and nothing else | `05-contracts/openapi.yaml` |
| 2 | **P-05 records the removal** in the revision preamble; the story body named no path and is untouched | `02-specify.md` §Revision amendment note |

**Unaffected:** `GET /portfolio/accounts/{accountId}` (P-04) and
`GET /portfolio/accounts/{accountId}/holdings` (P-06) keep their per-account paths. Only the
performance operation was ever spelled twice.

### Versioning

Pack **1.1.1 → 1.1.2**; OpenAPI `info.version` **2.0.1 → 2.0.2**, the revision history in the info
block keeping all three entries. A patch rather than a major, for 1.1.1's reason: 2.0.0 had already
declared the operation deprecated and superseded, so no client could reasonably have built on it.

Bundle `VERSION` unchanged, as at 1.1.0.

## 1.1.1 — 2026-09-12

**`byClass` is deleted from the allocation response. This supersedes a decision taken one day
earlier** — 1.1.0 (below, *Two judgement calls, recorded*) kept the member in the contract, marked
`deprecated`, non-required and permanently `unavailable`. The client decision is not in question and
has not changed: Asset Class Allocation was removed on **2026-09-02** and remains removed. What
changed is how the contract expresses it.

### Why 1.1.0's reasoning does not hold

**1. The deprecation rationale assumes a consumer, and there is none.** A deprecation window exists
to spare an existing client a coordinated deploy. The mobile app is **not in production** — no store
release, no Azure deployment — and the mobile team is coding against this contract now. Removing the
member today costs them nothing; removing it after they ship costs a coordinated change. The one
argument for keeping it was the one condition that does not apply.

**2. The audit-trail argument was a category error.** 1.1.0 justified retention by analogy to ADR-003
being kept in the constitution after supersession. An ADR *is* a decision record and must persist. An
API field is not a decision record. The trail for *"class allocation was removed on 2026-09-02"*
lives in this changelog and in the [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio)
amendment, both of which already carry it, and neither of which is reachable by a client calling
`GET /portfolio/allocation`.

**3. A permanently `unavailable` member is an invitation.** A field that exists, is declared, and
never has data reads as unfinished work rather than as removed scope. Within one week an agent built
the class dimension once and had it reverted. Deleting the member removes the affordance; a
`deprecated: true` flag does not.

### What changed

| # | Change | Where |
|---|---|---|
| 1 | **`byClass` deleted from `AllocationResponse`.** Not deprecated — absent. The deprecation paragraph is gone from the `/portfolio/allocation` description | `05-contracts/openapi.yaml` |
| 2 | **`AllocationDimension.dimension` narrowed to `[category]`.** `class` was the only other value and nothing can now produce it; `AllocationSlice.code` is described as an Orion asset category | `05-contracts/openapi.yaml` |
| 3 | **P-02 describes one dimension.** The "deprecated in the contract, not deleted" clause is replaced by the deletion | `02-specify.md` P-02 + §Revision 1.1.0 amendment note |
| 4 | **Response-level class references removed** from the Salesforce work package and the data model. `AssetAllocationSlice.dimension` keeps `class` as a **storage** enum value this build never writes — that is a schema value, not a served field — and §3.6's stale "category and class" read rule is corrected | `05-contracts/salesforce.md` §4 · `03-data/data-model.md` §3.6 |

**Kept deliberately: `Holding.classCode`.** The client removed the allocation *card*, not the class
attribute on a position. It is still served on P-06 holding rows, still sourced from Orion, and is
not in scope here — as 1.1.0 already recorded.

### Versioning

Pack **1.1.0 → 1.1.1**; OpenAPI `info.version` **2.0.0 → 2.0.1**, with both entries kept in the info
block's revision history so the reversal is legible rather than silently rewritten. The contract bump
is a patch and not a major one on purpose: 2.0.0 had already dropped `byClass` from `required` and
declared it permanently `unavailable`, so no client could have depended on its content. Nothing has
shipped, so no deprecation window is served — which is the whole point of the change.

The note that the project Slack thread reads the other way on this scope, and that the **2026-09-02
email governs**, stands unchanged and is retained in the contract.

Bundle `VERSION` unchanged, as at 1.1.0.

## 1.1.0 — 2026-09-11

**Client scope change, not an editorial pass.** Six behaviours specified at 1.0.0 were changed on the
client's written instruction. Everything below traces to one document.

### The authority, and why it is not in Slack

On **2026-09-02** the OnePoint CEO replied **"Confirmed."** to a written Neopix summary of the
client's portfolio decisions, and added one clause of his own: *"Same experience should exist when
clicking on any of the individual investment accounts as well."* The summary he confirmed reads:

- **Screen 1 — Total Value OnePoint Assets:** *"No YTD Performance info. Not a feature flag, just
  removed completely."* (only requested change on that screen)
- **Screen 2:** Total Value same; Mountain Chart keep, no change; *"Investment Accounts. Same. No YTD
  Performance Data, Removed completely."*
- **Screen 3:** Total Value same; Mountain Chart keep; *"Asset Category Allocation - Keep. Asset Class
  Allocation - Remove."*; *"Add Performance Bar Chart underneath Asset Category Allocation. 2 bars -
  Year to date, Last year. - feature flag, defaulted on."*

Supporting, from the Neopix relay of the 27 August client meeting: *"Performance will be available at
the household and account level for only the following time periods: Year to Date (YTD), Last Year
(Prior Full Year)."*

**That email was never posted to the project Slack channel.** Read on its own, the Slack thread
supports the opposite reading on all three screens — three separate analyses reconstructed the
decision wrongly from it, and one wrong build followed. Anyone auditing this revision should expect
Slack to disagree; that disagreement is the known condition, not a missing piece. **Slack is not a
source for this scope.** Where the two conflict, the 2026-09-02 email governs.

### What changed

| # | Change | Where |
|---|---|---|
| 1 | **YTD performance struck from the summary and account surfaces.** `ytdReturnPct` removed from `FinancialAccountSummary`; **P-01**, **P-03** and **P-04** state the removal is unconditional, *not* flag-gated | `02-specify.md` P-01 / P-03 / P-04 · `05-contracts/openapi.yaml` |
| 2 | **Asset Class Allocation removed.** **P-02** is by category only; `byClass` dropped from `AllocationResponse.required` and marked `deprecated` — always `unavailable`, no slices, never rendered | `02-specify.md` P-02 · `openapi.yaml` · `05-contracts/salesforce.md` §4 · `03-data/data-model.md` §3.6 |
| 3 | **Performance timeframes narrowed to `YTD` and `LAST_YEAR`.** The 1M / 3M / 6M / 1Y / 3Y enum is withdrawn; an unrecognised timeframe is now a 400, not an empty series | `02-specify.md` P-05 · `openapi.yaml` · `salesforce.md` §6 · `data-model.md` §3.5 |
| 4 | **Performance gains a household level.** New `GET /api/v1/portfolio/performance?level=household\|account`, mirroring the allocation endpoint; the account-only path is retained and `deprecated`. `AccountPerformanceResponse` → `PerformanceResponse`, which gains `level` and a period `returnPct`. Story renamed *See portfolio and account performance* | `02-specify.md` P-05 · `openapi.yaml` |
| 5 | **New story P-11 — See the performance bar chart.** Must, Cost 2. Two bars (YTD, Last Year) directly under Asset Category Allocation, at household *and* account level, behind **`portfolio_performance_chart`**, **defaulted on**. Plots the **P-05** period `returnPct`; no new endpoint, source or figure. Flag added to the CFG-04 catalogue | `02-specify.md` P-11 · `05-specs/03-configuration/02-specify.md` CFG-04 + its `openapi.yaml` and `salesforce.md` · `data-model.md` §2.3 |
| 6 | **Stale source attribution fixed** *(this one is ours, not the client's)*. **P-05** and **P-06** named Salesforce as the source; [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (2026-08-25) moved holdings and account performance to the scheduled Orion API pull. **P-01**, **P-02**, **P-03** and **P-04** now say explicitly that they stayed on the Salesforce path, so the split is legible rather than assumed. Each story's `Salesforce:` heading is now `Source:` | `02-specify.md` all Must stories · `openapi.yaml` · `salesforce.md` · `data-model.md` §3.5 |

### ADR-044

[ADR-044 — Orion portal parity for V1 Portfolio](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio)
scoped *"allocation by category **and class**"* and account-level performance, which changes 2 and 3
contradict. It is **amended, not superseded**, in the form used for ADR-024 and ADR-025 on
2026-08-25: Status `Accepted · amended`, dated `amended 2026-09-11`, with a clause-by-clause table of
what now reads differently. Its load-bearing half survives untouched — **P-08 tax lots, P-09
transactions and P-10 benchmarks remain Won't**, and Phase 1 is still scoped to what the client asked
for rather than to Orion portal breadth. Only the surface list moved, which is what an amendment is
for.

### Two judgement calls, recorded

**The P-01 YTD realized gain/loss card is retained, unchanged.** *Realized gain/loss* is a
year-to-date dollar tax figure; *performance* everywhere else in this pack, and in the 27 August
relay, means a time-period return. On that reading the flagged card is not what Screen 1 removed.
Against it: the card is the only YTD artifact on Screen 1, and *"not a feature flag"* is a phrase
that fits a thing which currently is one. The email does not settle it, guessing here has already
produced one wrong build, and so nothing was changed: the card and `portfolio_ytd_realized_gl` ship
exactly as at 1.0.0, and **P-04**'s `ytdGainLoss` — the same artifact at account level — is held with
it. This is the pack's one open question and is logged in `01-overview.md` §9.

**`byClass` is deprecated in place, not deleted.** — **Superseded by 1.1.1 (2026-09-12): the member
is deleted.** The paragraph is kept as written because it is the record of what was decided on
2026-09-11 and why; read 1.1.1 for why the reasoning did not hold. Middleware already serves it permanently
`unavailable`, so a deprecated non-required member is behaviourally identical to deletion for the
client and needs no coordinated deploy. Retaining it keeps a removed dimension visible in the
contract where a deletion would leave a silent hole — the same discipline that kept ADR-003 in the
constitution after it was superseded. `Holding.classCode` is untouched: the client removed the class
*allocation card*, not the class attribute on a position.

### Versioning

Pack **1.0.0 → 1.1.0**; `01-overview.md` and `02-specify.md` dated **2026-09-11**. The OpenAPI
`info.version` goes to **2.0.0** — a different number on purpose. The pack version tracks the
document revision; the contract version tracks wire compatibility, and these changes break a client
built against 1.0.0 (`ytdReturnPct` gone, `byClass` no longer required, the timeframe enum narrowed,
a schema renamed). Nothing has shipped to a client, so no deprecation window is served.

The **bundle** `VERSION` is deliberately left at 1.0.0, matching how ADR-047 through ADR-064 were
handled post-lock: constitution amendments have not bumped the bundle before, and this one does not
either.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.
