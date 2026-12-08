---
title: "E08 Planning — Specification"
---

> Scope: Holistic financial picture — net worth, goals, expenses, client-linked accounts; Orion + eMoney combined for planning.  
> Source trail: Workshops 6, 8, 9, 10 (external) · [data-model.md §4](/03-data/data-model/) · [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) · [ADR-012](/01-constitution/constitution/#adr-012--no-emoney-gauge-embeds) · [ADR-029](/01-constitution/constitution/#adr-029--home-without-emoney) · [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation) · [ADR-040](/01-constitution/constitution/#adr-040--institution-first-emoney-linking)
> Spec version: 1.3.0 · Last updated: November 9, 2026  
> Discovery package: [01-overview.md](/05-specs/08-planning/01-overview/) (constraints, acceptance demo)  
> Delivery rules: [AGENTS.md](/agents/)

Stories carry MoSCoW tags; definitions in [specs README](/05-specs/readme/#moscow). Story bodies follow the index order. Each story is independently deliverable; **Depends on** does not expand acceptance. Client acceptance demo: [01-overview.md §8](/05-specs/08-planning/01-overview/#8-acceptance-demo).

Naming: Tab **Planning**; attribution **Powered by eMoney**. Allocation scope `planning_combined`. Flags `planning_enabled`, `planning_overview`, `planning_expenses`, `planning_goals`, `planning_linked_accounts`, `planning_monte_carlo`.

Contracts: [OpenAPI](/05-specs/08-planning/05-contracts/openapi/) is the machine-readable API source; this document defines behaviour. Salesforce build pack: [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/). Global integrations: [salesforce.md](/04-integrations/salesforce/) · [emoney.md](/04-integrations/emoney/).

> **Sources corrected 2026-09-02 — behaviour unchanged.** The `Salesforce:` line under each story
> previously named custom objects (`Planning_Overview__c`, `Financial_Goal__c`, `Expense_Item__c`,
> `Linked_Account__c`). Callaway built planning on standard FSC objects behind one bulkified resource
> (26 Aug design revision), so those pointers are restated below. **No acceptance criterion changes.**
> Where a source does not exist yet, each story's existing error-and-edge rule already governs the
> answer — `unavailable`, hidden section, or omitted field. Nothing is invented to fill a gap.
> Build state per story: [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §1; open gaps: §6.

---

## Non-functional requirements

| ID | Requirement |
|:---|:---|
| NFR-01 | Planning overview and linked-account list return within **1.5 seconds** p95 when SF sync cache is warm. |
| NFR-02 | All monetary figures carry a **data as of** timestamp and a **source label** (`sourceLabel`), shown as "As of" and "Source" under every widget. The timestamp is the date the source gives the figures. When the source gives none (today `plan.as_of` is null), it is the time the middleware last synced the household's planning data, and the figure is served rather than withheld; the app explains on screen that such dates are sync dates. See [Source and As of](#source-and-as-of). |
| NFR-03 | Missing goals, expenses, Monte Carlo, or linked-account data does not block net worth or allocation — return `unavailable` or omit sections; do not invent values. |
| NFR-04 | Linked-account credentials are never stored in the mobile app; relink and link flows run in eMoney-hosted WebView. *Proposed under [ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components):* the flows run in eMoney's UI Components inside a WebView, which send bank credentials to eMoney directly; neither the app's storage nor middleware ever holds them. The eMoney token the app receives is a credential too: kept in memory only, never logged, never in a URL. |

### Source and As of

*Added 9 November 2026 (1.2.0).* `sourceLabel` names the **system** the figures came from. It is free text, displayed as given; the app never switches on it.

| Section | `sourceLabel` | Default when Salesforce sends none |
|:---|:---|:---|
| Overview, allocation (**PL-03**), plan probability (**PL-04**), Monte Carlo (**PL-05**), expenses (**PL-06**), goals (**PL-07**), linked accounts (**PL-08**) | Salesforce `financialPlanning.dataSource`, as sent | **eMoney** |
| Net worth (**PL-02**, Home **PL-11**) when Salesforce composes it (`portfolio.householdNetWorth`, ADR-071) | Salesforce `portfolio.dataSource`, as sent | **Orion** |
| Net worth when the middleware composes it (ADR-060) | **Orion + eMoney** | n/a |

- A blank `dataSource` counts as none. The defaults are settings: the middleware stores what Salesforce sent and applies the default when it answers, so changing a default needs no re-sync and no code change.
- `dataAsOf` follows NFR-02: the section's own date when the source gives one, otherwise the household's last planning sync.

---

## Story index

| ID | Actor | Story | MoSCoW | Cost |
|:---|:---|:---|:---|---:|
| [PL-01](#pl-01--open-the-planning-tab) | Client | Open the Planning tab | Must | 1 |
| [PL-02](#pl-02--see-net-worth) | Client | See net worth | Must | 8 |
| [PL-03](#pl-03--see-planning-allocation) | Client | See planning allocation | Must | 6 |
| [PL-04](#pl-04--see-plan-probability) | Client | See plan probability | Must | 1 |
| [PL-05](#pl-05--see-monte-carlo-projection) | Client | See Monte Carlo projection | Must | 2 |
| [PL-06](#pl-06--see-expenses) | Client | See expenses | Must | 2 |
| [PL-07](#pl-07--see-financial-goals) | Client | See financial goals | Must | 2 |
| [PL-08](#pl-08--see-linked-accounts) | Client | See linked accounts | Must | 3 |
| [PL-09](#pl-09--relink-broken-account) | Client | Relink broken account | Must | 4 |
| [PL-10](#pl-10--link-institution) | Client | Link institution | Must | 8 |
| [PL-11](#pl-11--see-planning-context-on-home) | Client | See planning context on Home | Must | 1 |
| [PL-12](#pl-12--add-manual-account) | Client | Add manual account | Won't | 8 |
| [PL-13](#pl-13--edit-expenses-in-app) | Client | Edit expenses in app | Won't | 6 |
| [PL-14](#pl-14--edit-linked-account-nickname) | Client | Edit linked account nickname | Won't | 2 |

---

## User stories

### PL-01 — Open the Planning tab

MoSCoW: Must  
As a client with planning enabled and an active eMoney plan  
I want to open the Planning tab  
So that I can see my full financial picture beyond Orion-managed assets.

Expected behavior:

- Available when `planning_enabled` is true and the household has an active eMoney plan synced to Salesforce.
- Unavailable when `planning_enabled` is false or no active plan exists — Planning tab hidden, Home planning context hidden (**PL-11**).
- Overview section available when `planning_overview` is true.
- Expenses section available when `planning_expenses` is true.
- Goals section available when `planning_goals` is true.
- Linked accounts section available when `planning_linked_accounts` is true.

Error and edge cases:

- `planning_enabled` false, or the section flag false — 403 `feature_disabled` on Planning APIs; tab or section hidden.
- No active eMoney plan (eMoney not linked, or no sync has brought a plan yet) — 403 `no_plan` on Planning APIs. The tab UX may stay the same as `planning_enabled` false, but the code differs so the app can show a "plan not connected yet" empty state. *Amended 9 November 2026 (1.3.0): until then the two answered identically, code included, so that the response did not reveal whether a household is enrolled; the only reader is the client about their own household, and the app needs to tell the states apart.*
- Every 403 on Planning APIs carries one of `feature_disabled`, `no_plan`, `no_expenses` (**PL-06**), `no_goals` (**PL-07**) or `link_unavailable` (**PL-09**, **PL-10**). The status stays 403 for all of them; the app branches on the code. *Proposed ([ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components)):* `POST /planning/link-session` also answers 503 `link_service_unavailable` when eMoney's token service fails; that one is retryable and is not a 403.

Salesforce:

- `FinancialPlan` presence (`financialPlanning.plan` non-null) and the `Planning_Overview__c` / `Planning_Goals__c` switches on `Mobile_Features_MASTER_SWITCH__c` ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §3). A null `plan` **is** the "no active eMoney plan" case above.

---

### PL-02 — See net worth

MoSCoW: Must  
As a client on Planning  
I want my net worth with assets and liabilities  
So that I understand my overall financial position.

Expected behavior:

- Available when `planning_overview` is true.
- Returns: **net worth**, **total assets**, **total liabilities**, **dataAsOf**.
- Optional when present: **net worth YTD change** (amount), **net worth YTD change %** — absent when unavailable.

> **Pending — [ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce) (Proposed, 2026-10-21).** On acceptance the three bullets below replace the two that follow them, and the composition edge cases are withdrawn. Until then the current rule stands.

- **Net worth is calculated in Salesforce** and served as published: `portfolio.householdNetWorth` = the Orion AUM held in Salesforce + eMoney's net worth less every planning account marked `managed_in_orion`. Middleware does not compose, adjust or reconcile it ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)).
- **Total assets and total liabilities are the eMoney plan's** — `financialPlanning.plan.total_assets` and `.total_liabilities`, served as published.
- **Each figure stands alone.** Any of the three may be served while another is omitted. They are **not expected to reconcile**: the plan values Orion-managed accounts at eMoney's figure, net worth at Orion's. Middleware never adjusts either side to make Assets − Liabilities equal Net Worth.
- ~~Net worth is middleware-computed from Salesforce inputs per [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation), composed as [ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) specifies: Orion managed value + eMoney assets + insurance cash value + home value − eMoney liabilities. De-duplication is guaranteed at the source ([ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)); middleware verifies it and never matches account numbers.~~ *(superseded on acceptance of ADR-071)*
- ~~Does not use eMoney-displayed net worth totals as the source value. `plan.net_worth` is read for reconciliation only and never served.~~ *(superseded on acceptance of ADR-071 — `plan.net_worth` is no longer read)*

Error and edge cases:

- `planning_overview` false — section hidden.
- Required inputs missing — retryable error; values are not invented.
- ~~**Composition strategy `unknown`** — `netWorth`, `totalAssets` and `totalLiabilities` are omitted. Whether `plan.total_assets` already contains the Orion-managed book is unresolved, and adding it twice would inflate the headline by the size of the managed portfolio ([ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns)). An omitted figure is the correct answer over a plausible one.~~ *(withdrawn on acceptance of ADR-071)*
- ~~Insurance cash value or home value absent — additive terms; net worth is unaffected.~~ *(withdrawn on acceptance of ADR-071 — no longer middleware terms)*
- **`householdNetWorth` null or absent** — `netWorth` omitted; total assets and liabilities still served when present. Never zero, and never rebuilt from the plan totals.
- **`total_liabilities` is `0`** — served as `0`. Absent — `totalLiabilities` omitted. The two are different answers.
- **A figure with no source date** — that figure is omitted (NFR-02). A sync or retrieval time is not substituted. `plan.as_of` null withholds total assets and liabilities; the date of `householdNetWorth` is `(TBD)` with Callaway, and until it is defined net worth is withheld too.
- **`dataAsOf`** — the oldest source date among the figures served.
- **All three omitted** — the `netWorth` section is absent, as today.
- **Net worth YTD change** — omitted under ADR-071 until Salesforce supplies a change on the same basis as `householdNetWorth`. The eMoney plan's change describes eMoney's net worth, and served beneath the Salesforce figure it would not belong to it.
- **Rollback** — the ADR-060 behaviour above (struck through) stays selectable by configuration until it is removed after a stable period ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce) decision 5). Selected, it behaves exactly as it does today.

Salesforce:

- On acceptance of ADR-071: `portfolio.householdNetWorth` for net worth (`(TBD)` source field); `financialPlanning.plan` (`FinancialPlan`) `total_assets` / `total_liabilities` / `as_of` for the plan totals ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §5).
- Until then: `financialPlanning.plan` (`FinancialPlan`) for the eMoney terms; `portfolio.managedHouseholdValue` for the Orion term ([data-model.md §4.1](/03-data/data-model/), [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §5).

---

### PL-03 — See planning allocation

MoSCoW: Must  
As a client on Planning  
I want asset allocation across my full financial picture  
So that I understand exposure including assets outside OnePoint management.

Expected behavior:

- Available when `planning_overview` is true.
- Scope: `planning_combined` — Orion ∪ eMoney assets for net worth composition; Orion wins on managed duplicates.
- Uses the **planning taxonomy** only — not the Orion `portfolio_orion` taxonomy.
- Returns allocation slices: `code`, `label`, `marketValue`, `weightPct` (0–1), `dataAsOf`.
- Weights sum to 1.0 within ±0.01.
- Status: `ready` or `unavailable`.

Error and edge cases:

- `planning_overview` false — section hidden.
- Allocation absent in Salesforce — status `unavailable`; slices are not invented.

Salesforce:

- Planning allocation rollups or middleware-computed slices from SF inputs ([data-model.md §3.6](/03-data/data-model/), `scope=planning_combined`).
- **No source exists today.** The resource returns no allocation rollup and no per-account eMoney holdings to compute one from ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #4), so this section serves `status: "unavailable"` with no slices — which is the rule already stated above, not a degradation of it. `portfolio_orion` is unaffected and must not be substituted ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)).

---

### PL-04 — See plan probability

MoSCoW: Must  
As a client on Planning  
I want the probability that my financial plan will succeed  
So that I know whether I am on track.

Expected behavior:

- Available when `planning_overview` is true.
- Returns: **plan probability %** (0–1), **dataAsOf**.
- Source: eMoney plan probability synced to Salesforce (`plan.plan_probability_pct` ← `FinancialPlan`).

Error and edge cases:

- `planning_overview` false — field hidden.
- Probability absent — field omitted.
- Value outside `[0, 1]` — rejected and logged, not served. The percent scale is an open discrepancy between the design doc and live responses ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §4).

Salesforce:

- `financialPlanning.plan.plan_probability_pct` ([data-model.md §4.1](/03-data/data-model/)).

---

### PL-05 — See Monte Carlo projection

MoSCoW: Must  
As a client on Planning  
I want upside, median, and downside Monte Carlo outcomes  
So that I understand the range of possible futures for my plan.

Expected behavior:

- Available when `planning_monte_carlo` is true.
- Returns: **upside %**, **median %**, **downside %**, **dataAsOf** — each absent when unavailable.
- Source: eMoney Monte Carlo synced to Salesforce.

Error and edge cases:

- `planning_monte_carlo` false — section hidden.
- All three values absent — section hidden.

Salesforce:

- `financialPlanning.plan.monte_carlo_upside_pct` / `_median_pct` / `_downside_pct` ([data-model.md §4.1](/03-data/data-model/)). Same percent-scale rule as **PL-04**.

---

### PL-06 — See expenses

MoSCoW: Must  
As a client on Planning  
I want my plan expenses  
So that I understand my cash outflows.

Expected behavior:

- Available when `planning_expenses` is true.
- Simple plan: returns **annual living expense** total, **monthly average**, **dataAsOf** only.
- Itemized plan: returns header **annual total**, **monthly average**, **dataAsOf**, plus:
  - Category summaries: `categoryType`, `label`, `annualTotal`, `percentOfTotal`
  - Line items: `name`, `categoryType`, `amount`, `frequency`
- **Life phases.** A plan states its phases as separate active rows with adjoining periods (e.g. "Pre Retire Living Expense" to 2048, "Post Retire Living Expense" from 2048). The **header totals and category summaries count only the rows whose period covers `dataAsOf`** — this year's outflow; summing every phase would double it. The **line items list every active named row, whatever its period** — the plan's expenses, later phases included.
- Read-only — no in-app expense edits.
- Section hidden when no expense data exists in Salesforce — 403 `no_expenses`, distinct from `no_plan`: the plan exists and has no expense rows, and the app shows its own "no expenses recorded" empty state (1.3.0).

Error and edge cases:

- `planning_expenses` false — section hidden.
- No expense rows — section hidden.
- **Itemized mode unavailable today** — the row-label, subcategory, annual-total, period and as-of fields are all serialized `null` pending org metadata ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #6). Without a row label there is no itemized list to render, so the section serves **simple mode**: header totals only. A row is never given an invented name.
- **Line items do not add up to the header** when the plan has more than one phase: a later phase is listed but not counted. Line items carry no period on the wire, so the client cannot tell which item the header counts — open, see the [E08 changelog](/05-specs/08-planning/changelog/).
- **A missing period bound is open** — no start counts from the beginning, no end runs on. A row with neither covers every date.
- **Only a later phase is named** — the section is itemized (a named active row exists), the category summaries are empty (no named row is current), and the header still counts the current unnamed rows.

Salesforce:

- `financialPlanning.expenses[]` (`PartyExpense` WHERE `PartyId` = household) ([data-model.md §4.3–4.4](/03-data/data-model/)).
- **Header totals are middleware-computed.** `expenses[].annual_total` is a pending field, so the annual total is summed from line items by annualizing `frequency` (`monthly` × 12, `annual` × 1, `one_time` excluded from a recurring total); monthly average is `annual_total / 12`. Summed over the current phase only: active rows with `period_start` ≤ `dataAsOf` < `period_end`.
- `category_type` arrives as `PartyExpense.Type`, a spend category (`housing`), not the planning classification this story declares — mapping unresolved ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §4).

---

### PL-07 — See financial goals

MoSCoW: Must  
As a client on Planning  
I want progress toward my financial goals  
So that I know if I am on track for retirement and other targets.

Expected behavior:

- Available when `planning_goals` is true.
- Each goal returns: `name`, `fundedPct`, `probabilityPct`, `targetYear`, `status` (`on_track` | `at_risk` | `off_track`), `dataAsOf`.
- Section hidden when the household has no goals in Salesforce — 403 `no_goals`, distinct from `no_plan`, for the reason **PL-06** has `no_expenses` (1.3.0).

Error and edge cases:

- `planning_goals` false — section hidden.
- Empty goal list — section hidden.
- `plan` null — goals are omitted with it; the resource nests `goals[]` inside `plan`.
- `targetYear` unparseable — the field is omitted for that goal; the goal still renders.
- `status` outside the declared set — see below; the goal renders without a status rather than being dropped or defaulted to `on_track`.

Salesforce:

- `financialPlanning.plan.goals[]` (`FinancialGoal` WHERE `Household__c` = household) ([data-model.md §4.2](/03-data/data-model/)).
- `target_year` arrives as a **string**; `status` arrives as a lower-snake-cased picklist that does not use this story's vocabulary (`in_progress` in the 26 Aug example). Both are repaired in middleware; the status mapping is unresolved ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §4, §6 #8).

---

### PL-08 — See linked accounts

MoSCoW: Must  
As a client on Planning  
I want external accounts I linked through eMoney  
So that I know what feeds my plan and whether connections are healthy.

Expected behavior:

- Available when `planning_linked_accounts` is true.
- Lists **client-linked and held-away accounts only** — Orion-managed accounts are excluded.
- Each row returns: `institutionName`, `accountName`, `nickname` (absent when none), `accountType`, `connectionStatus` (`connected` | `broken` | `pending` | `disconnected`), `balance` (absent when connection is `broken`), `isManual`, `lastSyncAt`, `dataAsOf`.
- Duplicate Orion/eMoney accounts appear on Portfolio only, not in this list.
- Manual accounts (`isManual` true) show balance without holdings.

Error and edge cases:

- `planning_linked_accounts` false — section hidden.
- Empty list — section shows empty state.

Salesforce:

- ~~`Linked_Account__c` ([data-model.md §4.5](/03-data/data-model/)).~~ *(superseded 2026-11-26 — Callaway delivered `Planning_Financial_Account__c`, next bullet but one)*
- ~~**No source exists today.** The resource carries no linked-account array. A separate entity — `Linked_Account__c`, explicitly **not** `FinServ__FinancialAccount__c` — was requested of Callaway on 27 August and is unanswered ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #1). Until it lands, the endpoint serves an empty list with an honest `dataAsOf`, which is the empty-state case above.~~ *(superseded 2026-11-26 — answered; see the next bullet)*
- `Planning_Financial_Account__c`, served as `financialPlanning.planningAccounts[]` — a separate array from `portfolio.financialAccounts[]`, as requested on 27 August ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #1). Rows arrive with the daily eMoney → Salesforce sync, or sooner after a refresh (**PL-10**).
- The two sets are **disjoint by contract**, not by middleware matching: an eMoney-linked account that Orion also manages appears in `portfolio.financialAccounts[]` only, never here ([ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)). Middleware verifies and raises an ops warning on violation; it cannot match account numbers, because only the three-digit mask crosses the boundary ([ADR-059](/01-constitution/constitution/#adr-059--account-numbers-are-masked-to-three-digits)).

---

### PL-09 — Relink broken account

MoSCoW: Must  
As a client with a broken linked account  
I want to relink that account  
So that my plan reflects current data.

> **Proposed rewrite — [ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components) (draft, 18 November 2026).** Relink moves from a per-row URL in Salesforce to eMoney's Connection Management component. The text below replaces the per-row `relinkUrl` behaviour once ADR-072 is Accepted; until then the previous text (relink URL from `Linked_Account__c.Relink_Url__c`, action unavailable when absent) stands.

Expected behavior:

- ~~Accounts with `connectionStatus` = `broken` expose a **relink URL** from Salesforce.~~ *(replaced on acceptance of ADR-072 — the bullets below)*
- ~~Relink opens the eMoney-hosted flow in WebView.~~ *(replaced on acceptance of ADR-072)*
- ~~After successful relink and sync, account returns to `connected` with updated balance.~~ *(replaced on acceptance of ADR-072)*
- **Manage connections** on Planning opens eMoney's **Connection Management** component in a WebView, with a session from `POST /api/v1/planning/link-session`.
- The component reads the client's connections from eMoney directly and shows those that need attention. The client repairs a connection there: credentials, an MFA answer, or a bank OAuth login in the system browser.
- A broken row in **PL-08**, and the `linked_account_broken` alert ([E10](/05-specs/10-alerts/02-specify/)), open the same screen. The component cannot be opened on one connection; the client picks it.
- After a repair and the next eMoney → Salesforce → middleware sync, the account returns to `connected` with an updated balance.
- On close, the app refetches **PL-08** if the page reported a change (`changesData`), and asks for a refresh as in **PL-10**.

Error and edge cases:

- ~~`relinkUrl` absent — relink action unavailable for that row.~~ *(replaced on acceptance of ADR-072 — there is no per-row URL)*
- ~~WebView cancelled — account remains `broken`.~~ *(replaced on acceptance of ADR-072 — "Client closes the screen without repairing", below)*
- `planning_enabled` or `planning_linked_accounts` false — 403 `feature_disabled`; the action is hidden.
- No single eMoney client with the client's email, or linking not configured — 403 `link_unavailable`; the action is hidden (see PL-10).
- eMoney's token service fails — 503 `link_service_unavailable`; the app offers a retry. Nothing is stored and nothing is half-done.
- Client closes the screen without repairing — the account remains `broken`.
- The component shows a connection healthy while PL-08 still shows it `broken` — expected until the next sync. PL-08 is Salesforce's copy and lags eMoney.

Salesforce:

- ~~`Linked_Account__c.Relink_Url__c` (field name TBD) · Home alert wiring: [10-alerts](/05-specs/10-alerts/02-specify/).~~ *(replaced on acceptance of ADR-072)*
- ~~**No source exists today** — blocked behind the linked-account entity itself ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #1, #3). With no rows there is no broken row, so the relink action is unreachable rather than broken; the `relinkUrl` absent rule above already governs it.~~ *(replaced on acceptance of ADR-072)*
- Nothing new. The relink URL (§6 #3) is no longer needed; the eMoney id is found in eMoney, as in PL-10.
- Broken rows in PL-08 still come from `Linked_Account__c` (§6 #1). Home alert wiring: [10-alerts](/05-specs/10-alerts/02-specify/).

---

### PL-10 — Link institution

MoSCoW: Must  
As a client on Planning  
I want to link a financial institution  
So that new accounts feed my plan.

> **Proposed rewrite — [ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components) (draft, 18 November 2026).** eMoney never supplied a hosted linking URL; it supplies UI Components that need a user-scoped eMoney token, which middleware must mint. The text below replaces the configured-URL behaviour once ADR-072 is Accepted. Until then the previous text stands: middleware issues a configured URL, makes no eMoney API call, and answers 403 `link_unavailable` while none is configured.

Expected behavior:

- ~~**Link institution** opens eMoney institution linking in WebView: institution search → institution authentication → account selection.~~ *(replaced on acceptance of ADR-072 — the bullets below)*
- ~~Newly linked accounts appear in **PL-08** after eMoney → Salesforce → middleware sync.~~ *(replaced on acceptance of ADR-072)*
- ~~Source: eMoney linking API via middleware-issued WebView URL.~~ *(replaced on acceptance of ADR-072)*
- **Link institution** opens eMoney's **Add Accounts Dialog** component in a WebView: institution search (with eMoney's popular list, [ADR-040](/01-constitution/constitution/#adr-040--institution-first-emoney-linking)) → institution authentication → account selection.
- The app first calls `POST /api/v1/planning/link-session`. Middleware mints an eMoney token scoped to this client's eMoney user and returns it with the page URL and the components' settings. The app opens the page and passes the session to it over the WebView bridge, never in the URL.
- The components call eMoney directly from the device. Bank credentials and MFA answers go from the component to eMoney; they pass through neither the app's storage nor middleware (NFR-04).
- A bank that uses OAuth opens in the **system browser**, not in the WebView. The bank returns to an app deep link (`redirectUri`), and the app hands the result back to the page, which finishes the link.
- The token is short-lived. The page asks the app for a new one a minute before expiry; the app calls `link-session` again and passes the token in without reloading the page.
- Closing the dialog closes the screen. The app refetches **PL-08** if the page reported a change.
- **Refresh after a change.** When the page reported a change, the app also calls `POST /api/v1/planning/linked-accounts/refresh` once, as the screen closes — not once per connection. The same applies on closing **PL-09**'s screen. Middleware asks Salesforce to refresh the household from eMoney (`account-actions` `refreshEmoney`, the same job as the household's **Refresh eMoney** button) and answers 202. Salesforce runs the refresh asynchronously.
- Newly linked accounts appear in **PL-08** after that refresh and the next middleware planning sync. When a delay is configured (`Planning__EmoneyRefreshPlanningDelayMinutes`), middleware syncs that household's planning that many minutes after the refresh was queued, instead of waiting for the hourly pass. Without it, the hourly pass picks the household up. Without a refresh, the accounts arrive with the daily eMoney → Salesforce sync, as before.
- **Repeated refreshes.** When a cooldown is configured (`Planning__EmoneyRefreshCooldownMinutes`), a second refresh for the same household within that many minutes is answered 202 without calling Salesforce: the refresh already queued covers it. Without a cooldown, every call reaches Salesforce. The values are set once the duration of Salesforce's refresh job and eMoney's limits are known; both are open with Callaway.
- Manual (unlinked) accounts are not offered: the components run with `noManualAccounts` ([ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry), Won't).

Error and edge cases:

- Link flow cancelled — no new accounts added.
- Sync pending — new accounts show `connectionStatus` = `pending` until sync completes.
- `planning_enabled` or `planning_linked_accounts` false — 403 `feature_disabled`.
- No eMoney client has exactly the client's email — 403 `link_unavailable`. The action is hidden; an advisor corrects the email in eMoney or Salesforce.
- More than one eMoney client has that email — 403 `link_unavailable` and an ops warning. Middleware never picks one: the wrong pick would put this client's bank accounts into another person's plan.
- A spouse signing in with their own email — linked only if eMoney holds a client with exactly that email. Whether a spouse should link into the household's eMoney client is open (ADR-072).
- Linking not configured in middleware — 403 `link_unavailable`.
- eMoney's search, enrolment or token service fails or refuses — 503 `link_service_unavailable`, retryable. Its error detail is logged by code only. A failed enrolment stores nothing, so the next attempt starts again from the search.
- The token is refused straight after the client was enrolled — 503, retryable. eMoney accepts enrolment asynchronously (202), so the user may not exist yet; the stored id is kept.
- The token is refused for the stored id — middleware searches eMoney once. A different id replaces the stored one (enrolled, stored, used). None, or more than one, is 403 `link_unavailable` and the id is forgotten. A failed search is 503 and the id is kept.
- The search finds the same id that was just refused — 403 `link_unavailable` and an ops warning. The id is kept, the refusal is recorded, and enrolment is not repeated. For 15 minutes `link-session` answers 403 `link_unavailable` for this client without calling eMoney, then tries one token again. An issued token or a new email clears the refusal. *Not yet reachable:* until eMoney names the error that means an unknown user, every token error is 503 and nothing counts as refused (ADR-072).
- The token expires while a component request is waiting — that request fails; the component shows its own error and the client retries. The page's early refresh is there to make this rare.
- Bank login refused or abandoned in the system browser — the client returns to the dialog with nothing linked. What eMoney appends to `redirectUri` on refusal is open with eMoney.
- `connection-failed` from the component also fires when the bank asks for MFA. It is not an end state; the screen stays open.
- Refresh with `planning_enabled` or `planning_linked_accounts` false — 403 `feature_disabled`.
- Refresh while an admin impersonates the client (AD-03) — 403 `link_unavailable`; nothing is asked of Salesforce. The advisor preview cannot call it.
- Refresh for a household Salesforce cannot refresh — no `eMoney_External_ID__c`, or the same eMoney id on more than one household (Salesforce `409 CONFLICT`) — 403 `link_unavailable` and an ops warning. The accounts still arrive with the daily sync.
- Refresh that Salesforce refuses for any other reason, or does not answer — 503 `link_service_unavailable`, retryable. The cooldown is not started, so a retry reaches Salesforce.
- The refresh job runs but fails in Salesforce (for example, the integration user lacks `Emoney_Integration_Access`) — the client was answered 202 and nothing tells middleware. Salesforce records it on the household (`eMoney_Last_Sync_Status__c`); the accounts arrive with the daily sync.

Salesforce:

- ~~New `Linked_Account__c` rows after eMoney sync ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/)).~~ *(superseded 2026-11-26 — the rows are `Planning_Financial_Account__c`, next bullet but one)*
- ~~**The WebView URL has not been supplied** ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #5). Middleware issues a configured URL and makes no eMoney API call — Tier B stays out of scope ([ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow)). Unconfigured, the action is unavailable rather than pointed at a guessed address.~~ *(replaced on acceptance of ADR-072)*
- New `Planning_Financial_Account__c` rows (`financialPlanning.planningAccounts[]`) after the eMoney refresh or the daily sync ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/)).
- `POST /mobile/v1/account-actions` with `{"householdId","operation":"refreshEmoney"}` — 202 `{jobId, status:"queued"}`; 409 `CONFLICT` as above ([salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §2.1).
- `Account.PersonEmail`, which middleware already holds as `ClientUser.email` ([data-model.md §1.2](/03-data/data-model/)), is the email searched in eMoney. Nothing new is needed from Salesforce.

eMoney (direct, ADR-072):

- **Client search**, Planning API `GET /public/v2/clients?Email=…`, token for the main ClientId with scope `API`. Its results match by prefix, so middleware keeps only an exact, case-insensitive match on a client that is not deleted. Exactly one match gives the eMoney id, which is stored (`ClientUser.emoney_client_id`), so later sessions and token refreshes do not search again. It is searched afresh when the email changes or eMoney refuses a token for the stored id. The email is never logged.
- **Enrolment**, once per client, before the id is stored. Middleware first sends `PUT /aggapi/api/v1/users/application/{id}`, with the main ClientId and scope `AggApi`. On a 404 it sends `POST /aggapi/api/v1/users` with `userId` only. A stored id therefore always means an enrolled user. Middleware never creates a Planning client: with no match the answer is `link_unavailable`, and an advisor creates the client in eMoney.
- **Token**, with a client assertion signed by OnePoint's certificate, scope `AggApiUser`, `userid` = the eMoney id.
- Nothing else: middleware writes nothing to eMoney except the enrolment, and reads no planning data from it.

---

### PL-11 — See planning context on Home

MoSCoW: Must  
As a client on Home  
I want net worth and planning allocation with a path to Planning  
So that I can see my full financial picture at a glance.

Expected behavior:

- Available when `planning_enabled` is true and planning data exists.
- Home receives **net worth** from **PL-02** (`netWorth`, `dataAsOf`).
- Home receives **`planning_combined` allocation** from **PL-03** (same slices as Planning overview).
- Navigation from Home context opens Planning.
- Hidden when planning is disabled or net worth is unavailable.

Error and edge cases:

- Planning unavailable — Home omits planning context; Home remains usable.
- Allocation unavailable — Home shows net worth only.

Salesforce:

- Same payloads as **PL-02** and **PL-03**.

---

### PL-12 — Add manual account

MoSCoW: Won't

---

### PL-13 — Edit expenses in app

MoSCoW: Won't

---

### PL-14 — Edit linked account nickname

MoSCoW: Won't
