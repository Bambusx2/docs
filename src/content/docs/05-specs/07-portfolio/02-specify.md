---
title: "E07 Portfolio — Specification"
---

> Scope: OnePoint-managed AUM (Orion) — portfolio summary, asset allocation, accounts, account summary, performance, holdings, Home context.  
> Source trail: Workshops 6, 7, 10 (external) · **OnePoint scope decision, client email 2 September 2026** · [data-model.md §3](/03-data/data-model/) · [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) · [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) (amended 2026-09-11) · [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (supersedes ADR-003)
> Spec version: 1.2.0 · Last updated: December 4, 2026 (performance source setting, unreleased — see [CHANGELOG](/05-specs/07-portfolio/changelog/))  
> Discovery package: [01-overview.md](/05-specs/07-portfolio/01-overview/) (constraints, acceptance demo)  
> Delivery rules: [AGENTS.md](/agents/)

Stories carry MoSCoW tags; definitions in [specs README](/05-specs/readme/#moscow). Story bodies follow the index order. Each story is independently deliverable; **Depends on** does not expand acceptance. Client acceptance demo: [01-overview.md §8](/05-specs/07-portfolio/01-overview/#8-acceptance-demo).

Naming: Tab **OnePoint BFG Portfolio**; attribution **Powered by Orion**. Flags `portfolio_enabled` / `portfolio_ytd_realized_gl` / `portfolio_performance_chart`. Allocation scope `portfolio_orion` only.

Contracts: [OpenAPI](/05-specs/07-portfolio/05-contracts/openapi/) is the machine-readable API source; this document defines behaviour. Salesforce build pack: [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/). Global integrations: [salesforce.md](/04-integrations/salesforce/) · [orion.md](/04-integrations/orion/).

---

## Revision 1.1.0 — client scope decision of 2 September 2026

**Authority.** On **2 September 2026** the OnePoint CEO replied **"Confirmed."** to a written Neopix summary of the client's portfolio scope decisions, and added one clause of his own: *"Same experience should exist when clicking on any of the individual investment accounts as well."* That email is the authority for every change in this revision. The confirmed summary reads:

| Screen | Decision as confirmed |
|:---|:---|
| **1 — Total Value OnePoint Assets** | **No YTD Performance info. Not a feature flag, just removed completely.** Only requested change on this screen. |
| **2 — Accounts** | Total Value: same. Mountain Chart — keep, no change. **Investment Accounts: same. No YTD Performance data, removed completely.** |
| **3 — Allocation** | Total Value: same. Mountain Chart keep. **Asset Category Allocation — keep. Asset Class Allocation — remove.** Add a Performance Bar Chart underneath Asset Category Allocation: **2 bars — Year to Date, Last Year — feature flag, defaulted on.** |

Supporting, from the Neopix relay of the 27 August client meeting: *"Performance will be available at the **household and account level** for only the following time periods: Year to Date (YTD), Last Year (Prior Full Year)."*

**The Slack record disagrees, and must not be used.** This email was **never posted to the project Slack channel**. Read on its own, the Slack thread supports the opposite reading on all three screens — three separate analyses reconstructed the decision wrongly from it, and one wrong build followed. **The Slack thread is not a source for this decision. Do not re-derive scope from it.** Where Slack and the 2 September email disagree, the email governs, and the disagreement is expected rather than a sign that something is missing.

**What this revision does not decide** is listed in [01-overview.md §9 Open items](/05-specs/07-portfolio/01-overview/#open-items). Nothing outside the confirmed summary above was changed on the strength of this email.

**Amended 12 September 2026 (1.1.2).** The same rule is applied a second time, to a path rather than a member. 1.1.0 gave **P-05** two spellings — `GET /portfolio/performance?level=account&accountId=...` and the 1.0.0 `GET /portfolio/accounts/{accountId}/performance`, kept and marked `deprecated`. The second is now **deleted** from the contract. Nothing about P-05's behaviour changes: it was the same call, the same timeframes and the same response schema, so what is withdrawn is a duplicate spelling and not a capability. Reasoning in [CHANGELOG 1.1.2](/05-specs/07-portfolio/changelog/).

**Amended 12 September 2026 (1.1.1).** 1.1.0 implemented the class-allocation removal by *deprecating* `byClass` in the contract and serving it permanently `unavailable`. That is now a **deletion**: the member is gone from `AllocationResponse`, and **P-02** describes a single dimension. The client decision is unchanged — only how it is expressed in the contract. Reasoning in [CHANGELOG 1.1.1](/05-specs/07-portfolio/changelog/). `classCode` on a holding row is still untouched.

---

## Non-functional requirements

| ID | Requirement |
|:---|:---|
| NFR-01 | Portfolio summary and account list return within **1.5 seconds** p95 when SF sync cache is warm. |
| NFR-02 | All monetary, performance, and allocation figures carry a **data as of** timestamp and a **source label** (`sourceLabel`), shown as "As of" and "Source" under every widget. The timestamp is the date the source gives the figures, kept as given even when old. When the source gives no date, it is the time the middleware last synced that data; the app explains on screen that such dates are sync dates. See [Source and As of](#source-and-as-of). |
| NFR-03 | Missing allocation, holdings, or performance does not block account balances or account identity — return `unavailable` or omit fields; do not invent values. |
| NFR-04 | Full account numbers and CUSIPs are never logged in clear text; mobile receives masked account numbers only. |

### Source and As of

*Added 9 November 2026 (1.2.0).* `sourceLabel` names the **system** the figures came from, not the custodian. It is free text, displayed as given; the app never switches on it.

| Payload | `sourceLabel` | `dataAsOf` when the source gives no date |
|:---|:---|:---|
| Household summary (**P-01**, and Home **P-07**), from Salesforce | Salesforce `portfolio.dataSource`, as sent | Time of the household's last portfolio sync |
| Registrations, accounts (**P-03**, **P-04**), allocation (**P-02**), performance (**P-05**, **P-11**), holdings (**P-06**), value history: everything the scheduled Orion sync pulls | Always **Orion** | Time of the last Orion sync of that data |
| Performance (**P-05**, **P-11**) when the performance source setting is `Salesforce` *(added 2026-12-04)* | As the household summary: Salesforce `portfolio.dataSource`, as sent | As the household summary |

- When Salesforce sends no `portfolio.dataSource`, or a blank one, the label is a configured default, **Orion** unless changed. The middleware stores what Salesforce sent and applies the default when it answers, so changing the default needs no re-sync and no code change.
- A household whose Salesforce performance block has no `asOf` is shown, dated by its sync time. It is no longer skipped.

### Several Orion households (client entities)

*Added 2 December 2026 (unreleased).* One OnePoint household can hold **several Orion households**, which OnePoint calls **client entities**: usually one to three, sometimes a dozen. Salesforce sends them as `person-details.orionHouseholdIds` ([salesforce.md §6.1](/04-integrations/salesforce/)); the pull asks Orion about all of them ([orion.md §4](/04-integrations/orion/#4-data-flow)). The client sees **one** portfolio.

| Level | With several Orion households |
|:---|:---|
| Household figures the Salesforce half supplies (**P-01** headline, **P-05** YTD where Salesforce is the source) | Unchanged: Salesforce already reports the whole household |
| Household return from Orion (**P-05**, plotted by **P-11**) and the household value chart (`GET /portfolio/value-history`) | **One figure for all of them together**, which Orion computes as one portfolio. Never a sum or average of the households' own returns, and never one household's return standing for the whole |
| Registrations, accounts, holdings (**P-03**, **P-04**, **P-06**), and their returns and charts | Unchanged: each belongs to exactly one Orion household |
| Household allocation (**P-02**) | Across the accounts of every Orion household, as it already is across accounts |

**"Orion does not know" and "Orion did not answer" are different, and only the first changes what is shown.** Orion does not know an Orion household only when it answers for it with its own error page *Object does not exist*. Any other failure — a 5xx, a timeout, a dropped connection, a 404 without that page (a wrong address, a moved route) — is Orion **not answering**: the household keeps its last good projection whole, every Orion household of it included, and nothing is computed over the ones that did answer (orion.md §8, "serve the last good snapshot").

Error and edge cases:

- **One of the household's Orion households not answered** — nothing from Orion changes for the household on that pass; it keeps its last projection, and is asked again on the next.
- **An Orion household Orion does not know**, or one withheld because another OnePoint household carries the same id — the household return, the household value chart and the household allocation are `unavailable`, not computed over the rest: part of the money shown as the whole is the partial figure **NFR-03** rules out. The other Orion households' registrations, accounts and holdings, and their allocation per registration and account, are still shown. Logged, so Salesforce can be corrected.
- **An element Salesforce sends that is not an Orion id** (not a bare number, e.g. `Household-1165-36872`) — dropped and treated like an Orion household Orion does not know: some of the household's money is behind it, so the household return, value chart and allocation are `unavailable`; the other Orion households are still shown.
- **Orion knows none of the household's Orion households** (every one answered *Object does not exist*) — nothing from Orion is shown for it: no holdings, allocation, registrations, value chart or Orion return, and the Salesforce half still runs. What was shown before is not kept, because an id Orion does not know will not start to exist. If any of them was only not answered, the rule above applies instead.
- **Every one of the household's Orion households withheld** (each also carried by another OnePoint household) **or dropped** — the same: nothing from Orion is shown for it until Salesforce is corrected. What was shown before may be another family's money, which is what withholding a shared id exists to prevent.
- **Orion knows none of the Orion households in a whole pass** (every id it was asked about that pass answered *Object does not exist*) — taken as Orion not answering: nothing is cleared, every household keeps its last projection, and the middleware raises an error. That is Orion pointed at another environment or firm, not every family's ids gone at once. A household that really is unknown is cleared on a later pass, beside one Orion does know.
- **A household with no Salesforce accounts** whose Orion households are not all known — left as it was. Its whole portfolio is Orion's, and showing part of it, or nothing, would state a total nobody holds (a zero is a figure, not an absence).
- **No Orion household** (empty list) — the Salesforce half only, as for a household with no Orion id before.
- **The same id twice in one list** — counts once.

### UMA registrations and sleeves

*Added 8 December 2026 (unreleased; task OP-120, decisions of 2026-12-08).* A **UMA** (unified managed account) is one registration at the custodian whose money Orion manages in several **sleeves**, one per strategy. Orion carries it as one account marked `sleeveType` **Custodial account**, the real custodial account, and one account per sleeve under the same registration. The custodial account holds nothing of its own once sleeved; the sleeves hold the money. Salesforce sends the sleeves as financial accounts of their own, each with its own `orionAccountExternalId`.

This replaces the interim decision of 2026-10-27, never in this bundle, that folded a UMA's sleeves into its custodial account and showed one account. Folding hid the money whenever Salesforce sends no row for the custodial account, which it does not for any UMA seen so far: on a production household with three UMA registrations, 3.3M of 5.3M was left out and the household allocation was refused.

| Rule | Detail |
|:---|:---|
| **A sleeve is an account** | Each sleeve Salesforce sends is an account of its own, linked to its Orion account by `orionAccountExternalId` like any other, with its own holdings (**P-06**), allocation (**P-02**), returns (**P-05**) and value chart. Nothing is merged across sleeves. |
| **The custodial account is never shown** | An account Orion marks `sleeveType` **Custodial account** is not listed (**P-03**), and its id is a 404 everywhere (**P-04**, **P-05**, **P-06**, **P-02**), even when Salesforce sends a row for it. It holds zero, and its own return describes the account emptied into its sleeves (one reads −24.9% for a year at a value of zero). |
| **No sleeve is filtered by its kind** | Orion's only marker is `sleeveType`: *Normal sleeve*, *Distribution sleeve*, *Contribution sleeve*. A distribution sleeve, an income sweep or any other sleeve Salesforce sends is shown like the rest. Which sleeves a client sees is Salesforce's choice of rows ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)). |
| **A sleeve's name is its Orion model** | The display name of an account Orion manages under a model is Orion's `modelName` (e.g. *Capital Group Global Equity SMA*); without one, the Salesforce name. Salesforce names every sleeve of a UMA alike. |
| **Grouped by registration** | Every account carries its `registrationId`; the sleeves of a UMA share it. No new field marks a sleeve. |
| **A registration's name is its type** | e.g. *Individual*, *IRA*, *Beneficiary IRA* (Orion's account type text for the registration), never the client's name, which is what Orion's `registrationName` holds. |
| **A registration's return is Orion's for the registration** | One calculation over the whole registration, as for any registration; never computed from its sleeves' returns. |

- The masked account number of a sleeve is shown as Salesforce sends it, even where the source number carries a suffix (`32494178_GMAS`); no rule here changes it.
- How many accounts a UMA shows is how many sleeves Salesforce sends: all of them carry one `registrationId`, and the app groups them under that registration. A sleeve Salesforce does not send is in no account, total or allocation. So *"a UMA with 3 sleeves shows as 3 accounts under one registration"* holds when Salesforce sends all three (production household 15745: seven sleeves under one *Individual* registration).
- A cash sleeve's allocation (**P-02**, account level) is 100% Cash when Orion holds its positions (household 15745: a distribution sleeve holding only custodial cash). A sleeve Orion holds no positions for has no allocation and serves `unavailable`, not 100% Cash, even when Salesforce gives it a balance (an income sweep at 508.37 on the same household): the balance is Salesforce's, the positions Orion's.
- Open questions, not blocking: what Orion's `calculatedPerformanceOptionId` offset on some accounts means (see **P-05**, refused returns), and whether Salesforce will always leave the custodial account out.

---

## Story index

| ID | Actor | Story | MoSCoW | Cost |
|:---|:---|:---|:---|---:|
| [P-01](#p-01--browse-portfolio-summary) | Client | Browse Portfolio summary | Must | 3 |
| [P-02](#p-02--see-orion-asset-allocation) | Client | See Orion asset allocation | Must | 8 |
| [P-03](#p-03--browse-managed-accounts) | Client | Browse managed accounts | Must | 2 |
| [P-04](#p-04--see-account-summary) | Client | See account summary | Must | 2 |
| [P-05](#p-05--see-portfolio-and-account-performance) | Client | See portfolio and account performance | Must | 5 |
| [P-06](#p-06--see-account-holdings) | Client | See account holdings | Must | 5 |
| [P-07](#p-07--see-portfolio-context-on-home) | Client | See portfolio context on Home | Must | 1 |
| [P-11](#p-11--see-the-performance-bar-chart) | Client | See the performance bar chart | Must | 2 |
| [P-08](#p-08--drill-into-tax-lots-or-holding-detail) | Client | Drill into tax lots or holding detail | Won't | 8 |
| [P-09](#p-09--see-transactions-and-activities) | Client | See transactions and activities | Won't | 10 |
| [P-10](#p-10--compare-performance-to-benchmarks) | Client | Compare performance to benchmarks | Won't | 8 |

---

## User stories

### P-01 — Browse Portfolio summary

MoSCoW: Must  
As a logged-in client with portfolio enabled  
I want the total value of my OnePoint-managed AUM and YTD realized gain/loss when available  
So that I know the headline value of advisory assets.

Expected behavior:

- Available when `portfolio_enabled` is true; unavailable when false.
- Returns **total market value**, **dataAsOf**, and **YTD realized gain/loss** when `portfolio_ytd_realized_gl` is true and a value exists; otherwise YTD realized gain/loss is absent.
- Total market value is the sum of market values of visible managed financial accounts in scope.
- **No YTD performance figure appears on this screen** — no YTD return percentage, no period return, no performance series. The removal is **unconditional and not flag-gated**: there is no configuration under which a YTD performance figure returns to Total Value OnePoint Assets (client email, 2026-09-02, Screen 1 — *"No YTD Performance info. Not a feature flag, just removed completely."*). Performance now lives only in **P-05** and **P-11**.
- Empty household returns an empty summary; totals are not fabricated.

> **Open question — YTD realized gain/loss (the one item this revision deliberately does not resolve).**
> The flagged `ytdRealizedGainLoss` card ([ADR-033](/01-constitution/constitution/#adr-033--ytd-realized-gainloss-card)) **is retained unchanged** pending a written client answer.
> *Realized gain/loss* is a year-to-date dollar tax figure; *performance* everywhere else in this pack, and in the 27 August relay, means a **time-period return** (YTD, Last Year). On that reading the card is not what Screen 1 removed. Against that reading: the card is the only YTD artifact on Screen 1, and *"not a feature flag"* is a phrase that fits a thing which currently **is** one.
> Neither reading is certain, and guessing here has already produced one wrong build. Until OnePoint answers in writing, **the card ships exactly as specified in 1.0.0**. The same question governs `ytdGainLoss` on **P-04** — one answer settles both. Tracked in [01-overview.md §9](/05-specs/07-portfolio/01-overview/#open-items).

Error and edge cases:

- `portfolio_enabled` false — 403; deep links fall back to Home.
- Salesforce unavailable — retryable error; totals are not fabricated.
- Unauthenticated — Portfolio unavailable.

Source:

- **Salesforce (Tier A)** — Managed Financial Accounts and household YTD realized gain/loss fields ([salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/)). Balances and identity stay on the Salesforce path under [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data); only holdings (**P-06**) and performance (**P-05**, **P-11**) moved to the Orion API.

---

### P-02 — See Orion asset allocation

MoSCoW: Must  
As a client with managed AUM  
I want asset allocation for my portfolio and for each managed account, by asset category  
So that I can see how Orion-managed assets are distributed.

Expected behavior:

- Scope: `portfolio_orion` — Orion-managed accounts in the client’s visible set.
- Levels: **household (portfolio)** and **account**.
- Dimension: **by category** only, with status `ready` or `unavailable`.
- **Asset Class Allocation is removed** (client email, 2026-09-02, Screen 3 — *"Asset Category Allocation - Keep. Asset Class Allocation - Remove."*). The allocation response carries **one dimension**: `byClass` does not exist on it. It was deleted from the contract at OpenAPI **2.0.1** rather than deprecated in place — see [CHANGELOG 1.1.1](/05-specs/07-portfolio/changelog/). Re-adding a class dimension needs a new client decision, not a flag.
- Household and account allocations use the same category codes.
- Household `marketValue` for a code equals the sum of account-level `marketValue` for that code across visible managed accounts.
  - *Amended 2026-12-08 (OP-120).* This is how the household allocation is computed, not only a check on it: its slices are the sum of the visible accounts' own slices, never Orion's rollup for the whole Orion household. An Orion account no visible account links to (a UMA's custodial account, an account Salesforce does not send) is outside both the slices and the total, so it no longer makes the household allocation `unavailable`. See [UMA registrations and sleeves](#uma-registrations-and-sleeves).
- Each slice includes: `code`, `label`, `marketValue`, `weightPct` (0–1), `dataAsOf`.
- Weights for a level and dimension sum to 1.0 within ±0.01; residual rounding applies to the largest slice.
- Unclassified value appears in an **Unclassified** slice when present in Salesforce.
- Total slice `marketValue` equals the level total (household total from **P-01** or account market value from **P-04**) within ±0.01 when status is `ready`.
  - *Amended 2026-12-08 (OP-120).* The household level total is the sum of the visible accounts' Orion values, the money the slices describe. It can differ from the **P-01** headline, which is Salesforce's.

Error and edge cases:

- Empty portfolio — `byCategory` returns empty slices with status `unavailable`.
- Account not in household — 404.
- Category dimension absent in Salesforce — `byCategory` status `unavailable`.

Source:

- **Salesforce (Tier A)** — Orion/OASP allocation rollups for household and account; category taxonomy ([salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/), [data-model.md §3.6](/03-data/data-model/)). Allocation was **not** moved to the Orion API by [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) — only holdings and account performance were.

---

### P-03 — Browse managed accounts

MoSCoW: Must  
As a client on Portfolio  
I want a list of my OnePoint-managed accounts  
So that I can scan balances and open an account.

Expected behavior:

- Lists Orion-managed financial accounts in the visible household set.
  - *Amended 2026-12-08 (OP-120).* Each sleeve of a UMA registration is an account of its own; rows of one registration share its `registrationId`. See [UMA registrations and sleeves](#uma-registrations-and-sleeves).
- Each row includes: `id`, display name, masked account number, custodian name, account type, market value, `dataAsOf`, `sourceLabel` (**Orion**, per [Source and As of](#source-and-as-of)).
  - *Amended 2026-12-08 (OP-120).* Display name: Orion's `modelName` for an account Orion manages under a model, otherwise the Salesforce name.
- **No YTD performance data on the account rows** — the YTD return percentage is removed completely, not flag-gated (client email, 2026-09-02, Screen 2 — *"Investment Accounts. Same. No YTD Performance Data, Removed completely."*).
- Sorted by market value descending.
- Excludes orphan accounts not linked to the CRM parent household.
- Excludes closed and non-active managed accounts.
- *Added 2026-12-08 (OP-120).* Excludes a UMA registration's custodial account (Orion `sleeveType` **Custodial account**), even when Salesforce sends it. No other sleeve is excluded for its kind.
- Duplicate accounts between Orion and eMoney appear on Portfolio only.

Error and edge cases:

- Empty list when the household has no managed accounts.

Source:

- **Salesforce (Tier A)** — Managed Financial Accounts and custodian ([salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/)); unchanged by [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data).

---

### P-04 — See account summary

MoSCoW: Must  
As a client viewing one managed account  
I want that account’s identity and balance  
So that I know which account I am viewing and its current value.

Expected behavior:

- For account `{id}` in the household, returns: display name, masked account number, custodian, account type, market value, YTD gain/loss (absent when no value), `dataAsOf`, `sourceLabel` (**Orion**, per [Source and As of](#source-and-as-of)).
- **No YTD performance data on the account screen** — the YTD return percentage is removed completely, not flag-gated. The client's own clause extends the Screen 2 decision here: *"Same experience should exist when clicking on any of the individual investment accounts as well."* (client email, 2026-09-02).
- `ytdGainLoss` is **retained unchanged** — it is the account-level counterpart of the **P-01** card and carries the same unresolved question of whether *realized gain/loss* is what Screen 1 removed. See the open question under **P-01**; one client answer settles both.
- Available when allocation (**P-02**), performance (**P-05**), or holdings (**P-06**) are `unavailable`.

Error and edge cases:

- Unknown id or account not in household — 404.
  - *Amended 2026-12-08 (OP-120).* A UMA registration's custodial account is a 404 too, and so is every per-account route for it (performance, holdings, allocation, value history). The display name follows **P-03**.
- Salesforce balance missing — retryable error; balance is not invented.

Source:

- **Salesforce (Tier A)** — Financial Account fields ([salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/)); unchanged by [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data).

---

### P-05 — See portfolio and account performance

MoSCoW: Must  
As a client viewing my portfolio or one managed account  
I want performance for the two periods the firm reports  
So that I can see how my managed assets have performed.

Expected behavior:

- **Levels: household (portfolio) and account.** The same periods, the same status semantics and the same fields apply at both levels — *"Performance will be available at the household and account level"* (27 August client meeting, relayed in the 2026-09-02 email) and *"Same experience should exist when clicking on any of the individual investment accounts as well."* (the client's reply in that same email).
- **Timeframes: `YTD` (Year to Date) and `LAST_YEAR` (Prior Full Year) — and no others.** The 1M / 3M / 6M / 1Y / 3Y set specified in 1.0.0 is withdrawn: *"Performance will be available at the household and account level for only the following time periods: Year to Date (YTD), Last Year (Prior Full Year)."* A request for any other timeframe is a 400, not an empty series — those periods do not exist rather than having no data.
- `LAST_YEAR` is the **prior calendar year** (1 January – 31 December of the year before the current one). The email said *“Last Year (Prior Full Year)”* without naming the boundary, and the build ran on the calendar year as an assumption; it was **confirmed as the previous calendar year** at the client meeting of 2026-12-02, and is no longer an open item. The meeting notes (Fathom) read: *"Salesforce only provides 'last 12 months' data, while the requirement is for the previous calendar year. … Ingsoftware will update the graph to pull data directly from Orion."* *Amended 2026-12-04.*
- Each response carries a **period `returnPct`** for the requested timeframe — the single return figure for that whole period, absent when unavailable. This is the figure **P-11** plots.
- The series remains available for the mountain chart, which the client kept unchanged: each point includes date, market value, return % (absent when unavailable), `dataAsOf`.
- Status: `ready` or `unavailable`.

Error and edge cases:

- Performance absent upstream — status `unavailable`; neither the series nor `returnPct` is fabricated.
- Timeframe with no data — empty series, absent `returnPct`, status `unavailable`.
- Unrecognised timeframe — 400.
- Account not in household — 404.
- *Added 2026-12-04.* Performance source **Salesforce** and timeframe `LAST_YEAR`: `unavailable` at every level, because Salesforce sends no prior-calendar-year figure (see Source).
  - *Recorded 2026-12-08.* Except for a household Salesforce sends no account for: it is Orion's whole portfolio under either source (see Source), so its `LAST_YEAR` and registration returns are Orion's. A sleeve-folded custodial account's `YTD` is Orion's under either source too. The table under Source has the same exceptions.
    - *(superseded 2026-12-08, OP-120 — sleeves are no longer folded and the custodial account is not shown, so there is no folded custodial `YTD`: the household exception above stands, this sentence does not. See [UMA registrations and sleeves](#uma-registrations-and-sleeves).)*
- *Added 2026-12-08 (OP-120).* Each UMA sleeve has its own returns and value chart, under the same source rules as any account. A UMA registration's return is Orion's for the whole registration.
- *Added 2026-12-04.* Performance source **Orion** and an account Orion has no figure for (no `orionAccountExternalId`, an id Orion does not know, or an account that did not exist in the period): `unavailable` for that period, **even when Salesforce has a YTD for it** (see Source, no fallback).

Source:

- **Orion API (scheduled pull), not Salesforce.** Account performance is one of the two figures [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (2026-08-25, supersedes ADR-003) moved off the Salesforce path; the 1.0.0 text naming Salesforce Orion/OASP performance objects was stale. Orion is called only from the scheduled worker — never on a mobile request ([AGENTS.md](/agents/) hard constraint 2). Entity shape: [data-model.md §3.5](/03-data/data-model/).
- If Orion does not in fact serve performance, it falls back to Salesforce — the one clause [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) left unverified. Either way the periods and levels above are unchanged.
  - *Amended 2026-12-04.* Orion does serve it: both periods, at household, registration and account level, from `Reporting/Scope` ([orion.md §4](/04-integrations/orion/#4-data-flow)). The fallback is now a deployment setting, not a per-household decision, described below.

**Performance source setting** *(added 2026-12-04; agreed at the same meeting: both periods from Orion by default, Salesforce kept as a configured alternative)*. One setting, `Portfolio__PerformanceSource`, names the system **both** periods come from, at every level the contract serves (household, registration, account). Both bars of **P-11** therefore always come from one system.

| `Portfolio__PerformanceSource` | `YTD` | `LAST_YEAR` |
|:---|:---|:---|
| **`Orion`**: the default, also when unset or blank | Orion | Orion |
| `Salesforce` | Salesforce: `portfolio.performance.ytd` (household) and `financialAccounts[].ytdReturnPct` (account). Registration `unavailable`, because Salesforce has no registration tier | `unavailable` at every level |

- **Why `LAST_YEAR` has no Salesforce value.** Salesforce's performance block carries `ytd`, `qtd`, `mtd`, `oneYear` and `threeYear`. `oneYear` is a rolling twelve months, the `1Y` period withdrawn on 2026-09-02, and it is **never** shown as `LAST_YEAR`.
- **No fallback between sources.** With `Orion`, a period Orion has no figure for is `unavailable` even when Salesforce has one, and the reverse with `Salesforce`. One bar from each system would put two different calculations side by side on one chart.
- **Salesforce account rows.** Where the household's accounts are Salesforce's (Salesforce is the base under [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)), Orion's figures are attached to each Salesforce account through its `orionAccountExternalId`, exactly as holdings and allocation are. The household figure is Orion's one calculation over all of the household's Orion households ([Several Orion households](#several-orion-households-client-entities)).
- **A household with no Salesforce accounts** has no Salesforce account to switch to: Salesforce may still send a household YTD for it, but that figure describes no account on screen. Its performance is Orion's under either value, and Salesforce's household YTD for it, shown before this release, is not shown.
- **Changing the setting.** It is read when the service starts. After a restart, each household's figures switch at its next portfolio sync, and the previous source's figures are removed then, not kept beside the new ones. Switching to `Orion`, a household keeps its Salesforce figures until Orion answers for it: a sync Orion does not answer keeps the household's last projection, as everywhere else in E07, rather than showing no return at all. A household with no Orion household id has nothing in Orion to wait for and loses them at once. Any value other than `Orion`, `Salesforce` or blank stops the service from starting. The value in force is logged at startup.
  - *Recorded 2026-12-07 (middleware PR #40 review).* **Returns on the wrong calculation basis.** Returns Orion answers on a basis other than the one the deployment configures (its calculation method, IRR by default, and gross or net of fees) are refused, and treated as a sync Orion did not answer **for that return's scope**: the household, or the one account or registration Orion answered on another basis, keeps its last returns, and every other return is written as usual. One account Orion keeps answering on another basis never freezes the others. This holds with or without Salesforce accounts.
  - *Recorded 2026-12-07.* **A household Salesforce sends no account for** is Orion's whole portfolio. With an Orion household id of its own, a sync Orion does not answer keeps its Orion accounts, holdings, summary and returns; a Salesforce figure is not kept. A sync Orion answers but cannot complete for it (an id Orion does not know beside ids it does, or an id withheld or shared with another household) empties it, as before this release, until Salesforce's Orion household ids are corrected; so does having no Orion household id of its own. On the sync it loses the Salesforce accounts it had, its accounts, holdings and returns go, as before this release - but a household return Orion refuses for its calculation basis on that sync keeps its last, as a refused return does anywhere (one Orion wrote: under `Salesforce` the stored household return is Salesforce's, so it goes), and Orion's projection fills it at the next sync Orion answers for every id. It never shows returns beside an emptied account list.
  - *Recorded 2026-12-07 (middleware PR #40 review).* **A custodial account a UMA registration's sleeves fold into.** Under `Salesforce`, as before this release, its YTD is Orion's return for the registration it stands for, shown with the Orion label, not Salesforce's `ytdReturnPct`: the account's own figure describes the custodial account emptied into its sleeves, not the money the account shows. This is the one exception to "no fallback between sources"; under `Orion` there is none.
    - *(superseded 2026-12-08, OP-120 — no account is folded any more, so this exception is gone: "no fallback between sources" now has none. See [UMA registrations and sleeves](#uma-registrations-and-sleeves).)*

---

### P-06 — See account holdings

MoSCoW: Must  
As a client viewing one managed account  
I want the list of positions in that account  
So that I can see what I hold and each position’s weight.

Expected behavior:

- Status: `ready` or `unavailable`.
- When `ready`, each holding includes: name, symbol (absent when none), quantity, price, market value, weight % of the account, change % (absent when unavailable), category code (absent when unclassified), class code (absent when unclassified).
- Weight % is relative to account market value (**P-04**); weights sum to 1.0 within ±0.01.
  - *Added 2026-12-08 (OP-120).* A UMA sleeve's holdings are its own; a security two sleeves hold is a holding in each, never merged.
- Search and filter by name or symbol.

Error and edge cases:

- Missing symbol — row includes name only.
- Holdings absent upstream — status `unavailable`.

Source:

- **Orion API (scheduled pull), not Salesforce.** Holdings are the other figure [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (2026-08-25) moved off the Salesforce path — the record volume is why they were thin in Salesforce in the first place. The 1.0.0 text naming Salesforce Orion holdings was stale. Orion is called only from the scheduled worker ([AGENTS.md](/agents/) hard constraint 2). Entity shape: [data-model.md §3.4](/03-data/data-model/).
- `classCode` on a holding row is **unchanged**. The 2026-09-02 email removed the Asset **Class Allocation** breakdown (**P-02**), not the class attribute on a position; it does not decide this field, so this revision does not touch it.

---

### P-07 — See portfolio context on Home

MoSCoW: Must  
As a client on Home  
I want portfolio allocation context with a path to Portfolio  
So that I can see managed-asset mix without opening Portfolio first.

Expected behavior:

- When `portfolio_enabled` is true and household allocation is available, Home receives `portfolio_orion` household allocation **by category** from **P-02**.
- Home shows the **category** dimension only. There is no class breakdown anywhere — Asset Class Allocation was removed from the product on 2026-09-02 (**P-02**), so this is no longer a Home-versus-Portfolio distinction.
- Home does **not** carry the **P-11** performance bar chart. The 2026-09-02 email places that chart underneath Asset Category Allocation on the Portfolio allocation screen; it says nothing about Home, and this revision adds nothing Home-side that the email did not decide.
- Available when `planning_enabled` is false.
- Navigation from Home context opens Portfolio.
- Hidden when portfolio is disabled, empty, or allocation is unavailable. *Amended 2026-11-09: this is the allocation teaser; the summary below has its own rules.*
- Home also receives the **P-01** household summary as `portfolioSummary`, in the same shape and under the same rules as `GET /api/v1/portfolio/summary`, including no YTD performance figure and the `portfolio_ytd_realized_gl` gate. The app can then load Home with one request. `GET /api/v1/portfolio/summary` remains for the Portfolio tab.
- `portfolioSummary` does **not** depend on allocation: it is served when allocation is unavailable.
- `portfolioSummary` is omitted when portfolio is disabled, the household has never been synced, or it has no accounts. [data-model.md §12.2](/03-data/data-model/) omits a composite field with no value rather than sending a zero. A household with accounts whose real total is zero still receives it.

Error and edge cases:

- Allocation unavailable — Home omits portfolio context; Home remains usable. *Amended 2026-11-09: Home omits the allocation only; the summary follows the next case.*
- Summary unavailable — Home omits `portfolioSummary` and remains usable. The `503` of **P-01** is not raised on Home; with `portfolio_enabled` true and the field absent, the app shows the section as not available and never shows a zero total.

Source:

- Same payload as **P-02** household `byCategory` dimension — Salesforce (Tier A), unchanged by [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data).
- *Added 2026-11-09:* the line above is the allocation's source. Summary: same projection as **P-01**.

---

### P-11 — See the performance bar chart

MoSCoW: Must  
As a client viewing my portfolio or one managed account  
I want a bar chart of my return this year and last year, directly under the asset category allocation  
So that I can see recent performance without leaving the allocation view.

Added by the client email of **2026-09-02**, Screen 3: *"Add Performance Bar Chart underneath Asset Category Allocation. 2 bars - Year to date, Last year. - feature flag, defaulted on."*

Expected behavior:

- Placement: **directly underneath Asset Category Allocation** (**P-02** `byCategory`) on the allocation surface. Figma remains layout authority for the chart itself.
- **Exactly two bars — `YTD` (Year to Date) and `LAST_YEAR` (Prior Full Year).** No third bar, no period selector, no custom range.
- **Levels: household (portfolio) and account** — the same chart with the same behaviour at both, per *"Same experience should exist when clicking on any of the individual investment accounts as well."* (the client's reply, same email).
- Gated by **`portfolio_performance_chart`**, **defaulted on** — platform default and catalogue default are both `true`, so a household that has never been configured sees the chart ([CFG-04](/05-specs/03-configuration/02-specify/#cfg-04--publish-the-domain-option-catalog)). Unlike the Screen 1 and Screen 2 removals, this one **is** a flag, and the email says so explicitly.
- Each bar plots the **period `returnPct`** from **P-05** for that timeframe and level. This story introduces no new figure, no new source and no new upstream call.
- Available only when `portfolio_enabled` is true.
- Carries the `dataAsOf` of the **P-05** payload it plots (**NFR-02**).

Error and edge cases:

- `portfolio_performance_chart` false — chart omitted; the allocation surface is otherwise unchanged.
- **P-05** `unavailable` for one period — that bar is omitted. A missing return is never drawn as a zero bar (**NFR-03**).
- **P-05** `unavailable` for both periods — the whole chart is hidden, not drawn empty.
- `portfolio_enabled` false — 403 with the rest of Portfolio (**P-01**).
- Account not in household — 404.

Source:

- **P-05** at the matching level — therefore the Orion API scheduled pull ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)). No separate endpoint and no separate contract.
  - *Amended 2026-12-04.* More precisely, the system that **P-05**'s performance source setting names, Orion by default, with both bars from that one system. With `Salesforce`, the `LAST_YEAR` bar is omitted, because **P-05** answers `unavailable`.

---

### P-08 — Drill into tax lots or holding detail

MoSCoW: Won't

---

### P-09 — See transactions and activities

MoSCoW: Won't

---

### P-10 — Compare performance to benchmarks

MoSCoW: Won't
