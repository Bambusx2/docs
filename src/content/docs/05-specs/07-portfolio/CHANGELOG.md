---
title: "E07 Portfolio — Package Changelog"
---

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
