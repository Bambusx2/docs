---
title: "E07 Portfolio — Specification"
---

> Scope: OnePoint-managed AUM (Orion) — portfolio summary, asset allocation, accounts, account summary, performance, holdings, Home context.  
> Source trail: Workshops 6, 7, 10 (external) · **OnePoint scope decision, client email 2 September 2026** · [data-model.md §3](/03-data/data-model/) · [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) · [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) (amended 2026-09-11) · [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (supersedes ADR-003)
> Spec version: 1.1.2 · Last updated: September 12, 2026  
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
| NFR-02 | All monetary, performance, and allocation figures carry a **data as of** timestamp. |
| NFR-03 | Missing allocation, holdings, or performance does not block account balances or account identity — return `unavailable` or omit fields; do not invent values. |
| NFR-04 | Full account numbers and CUSIPs are never logged in clear text; mobile receives masked account numbers only. |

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
- Each slice includes: `code`, `label`, `marketValue`, `weightPct` (0–1), `dataAsOf`.
- Weights for a level and dimension sum to 1.0 within ±0.01; residual rounding applies to the largest slice.
- Unclassified value appears in an **Unclassified** slice when present in Salesforce.
- Total slice `marketValue` equals the level total (household total from **P-01** or account market value from **P-04**) within ±0.01 when status is `ready`.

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
- Each row includes: `id`, display name, masked account number, custodian name, account type, market value, `dataAsOf`, source label **Orion**.
- **No YTD performance data on the account rows** — the YTD return percentage is removed completely, not flag-gated (client email, 2026-09-02, Screen 2 — *"Investment Accounts. Same. No YTD Performance Data, Removed completely."*).
- Sorted by market value descending.
- Excludes orphan accounts not linked to the CRM parent household.
- Excludes closed and non-active managed accounts.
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

- For account `{id}` in the household, returns: display name, masked account number, custodian, account type, market value, YTD gain/loss (absent when no value), `dataAsOf`, source **Orion**.
- **No YTD performance data on the account screen** — the YTD return percentage is removed completely, not flag-gated. The client's own clause extends the Screen 2 decision here: *"Same experience should exist when clicking on any of the individual investment accounts as well."* (client email, 2026-09-02).
- `ytdGainLoss` is **retained unchanged** — it is the account-level counterpart of the **P-01** card and carries the same unresolved question of whether *realized gain/loss* is what Screen 1 removed. See the open question under **P-01**; one client answer settles both.
- Available when allocation (**P-02**), performance (**P-05**), or holdings (**P-06**) are `unavailable`.

Error and edge cases:

- Unknown id or account not in household — 404.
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
- `LAST_YEAR` is read as the **prior calendar year** (1 January – 31 December of the year before the current one). The email says *“Last Year (Prior Full Year)”* without naming the boundary; this is the assumption the build runs on until OnePoint says otherwise — see [01-overview.md §9](/05-specs/07-portfolio/01-overview/#open-items).
- Each response carries a **period `returnPct`** for the requested timeframe — the single return figure for that whole period, absent when unavailable. This is the figure **P-11** plots.
- The series remains available for the mountain chart, which the client kept unchanged: each point includes date, market value, return % (absent when unavailable), `dataAsOf`.
- Status: `ready` or `unavailable`.

Error and edge cases:

- Performance absent upstream — status `unavailable`; neither the series nor `returnPct` is fabricated.
- Timeframe with no data — empty series, absent `returnPct`, status `unavailable`.
- Unrecognised timeframe — 400.
- Account not in household — 404.

Source:

- **Orion API (scheduled pull), not Salesforce.** Account performance is one of the two figures [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (2026-08-25, supersedes ADR-003) moved off the Salesforce path; the 1.0.0 text naming Salesforce Orion/OASP performance objects was stale. Orion is called only from the scheduled worker — never on a mobile request ([AGENTS.md](/agents/) hard constraint 2). Entity shape: [data-model.md §3.5](/03-data/data-model/).
- If Orion does not in fact serve performance, it falls back to Salesforce — the one clause [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) left unverified. Either way the periods and levels above are unchanged.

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
- Hidden when portfolio is disabled, empty, or allocation is unavailable.

Error and edge cases:

- Allocation unavailable — Home omits portfolio context; Home remains usable.

Source:

- Same payload as **P-02** household `byCategory` dimension — Salesforce (Tier A), unchanged by [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data).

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

---

### P-08 — Drill into tax lots or holding detail

MoSCoW: Won't

---

### P-09 — See transactions and activities

MoSCoW: Won't

---

### P-10 — Compare performance to benchmarks

MoSCoW: Won't
