---
title: "E07 Portfolio — Salesforce Work Package (Tier A)"
---

> Global integration: [salesforce.md](/04-integrations/salesforce/) · [orion.md](/04-integrations/orion/)  
> Owner: Callaway · Consumers: Middleware  
> Required before: Portfolio demo (summary, accounts, allocation, holdings, performance)  
> Behaviour: [../02-specify.md](/05-specs/07-portfolio/02-specify/) · API: [openapi.yaml](/05-specs/07-portfolio/05-contracts/openapi/)  
> **Revised 2026-09-11** for the client scope decision confirmed by email on **2026-09-02** — Asset Class Allocation removed, performance narrowed to YTD + Last Year and extended to household level. The email was never posted to Slack and the Slack thread reads the other way; it is not a source for this scope. See [../02-specify.md §Revision 1.1.0](/05-specs/07-portfolio/02-specify/#revision-110--client-scope-decision-of-2-september-2026).  
> **Amended 2026-09-12** — the class dimension is now **deleted** from the allocation response rather than deprecated in it (OpenAPI 2.0.1). Nothing changes for Callaway: class rollups were already not requested.

---

## 1. Purpose

Serve Portfolio **accounts, balances and allocation** from Salesforce (Orion Data Sync for FSC / OASP).

> **This pack no longer covers holdings and account performance.** [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (25 Aug) moves them to a scheduled Orion API pull — the record volume is why they were thin here. The rows below are retained because Salesforce stays the served value until shadow ingest confirms the two sources agree, and because Salesforce remains the fallback where Orion does not serve a figure (performance is the open case). Middleware still never calls Orion on the request path.

| Story | Data | Source |
|---|---|---|
| P-01 Summary | Total market value, YTD realized G/L | SF |
| P-02 Allocation | Household and account; **by category only** (class removed 2026-09-02) | SF |
| P-03 Account list | Managed FAs, balances | SF |
| P-04 Account summary | FA identity, balances | SF |
| P-05 Performance | **Household and account**; **YTD and Last Year only** | SF — fallback only; Orion API is primary ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) |
| P-06 Holdings | Position rows per FA | SF — fallback only; Orion API is primary ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) |

No Positions provider, no PerformanceProvider, no middleware computation from external staging.

---

## 2. Objects (read)

| SF object | Middleware use |
|---|---|
| Parent + Orion child `Account` | Household graph; OASP performance % / as-of |
| `FinServ__FinancialAccount__c` | Managed accounts, balances, YTD G/L field. **The YTD return field is no longer consumed** — removed from the client surfaces on 2026-09-02 (**P-03**, **P-04**); it may stay in Salesforce but middleware does not project or serve it |
| `FinServ__FinancialHolding__c` (or OASP equivalent) | Position rows per FA — **P-06** |
| Performance / OASP series objects (TBD with OnePoint) | Account performance time series — **P-05** |
| `OASP_FSC__Custodian__c` | Custodian display name |
| Allocation / OASP rollup objects (TBD with OnePoint) | `portfolio_orion` allocation — household and account; by category and by class |
| `Mobile_Feature_Flags__c` | `Portfolio_Enabled__c`, `Portfolio_YTD_Realized_GL__c`, provider |

Field-level maps: [data-model.md §3](/03-data/data-model/). Prefer Callaway sandbox export names over docs when they differ.

**`portfolio.dataSource`** (string, on the `/financial-accounts` portfolio section; live in the sandbox since 2026-11, today `"Orion"`). The middleware shows it as the **Source** of the household summary (**P-01**, Home **P-07**) and of Salesforce's `householdNetWorth`, as sent: Callaway can change the wording without a middleware release. Absent or blank → the middleware's configured default (`Orion`) and a Warning in its log. Figures the middleware pulls from the Orion API itself are always labelled `Orion` and do not read this field. Rules: [../02-specify.md Source and As of](/05-specs/07-portfolio/02-specify/#source-and-as-of).

---

## 3. Visibility & dedupe rules (middleware)

1. Include FA only when `is_managed` / `FinServ__Managed__c` indicates OnePoint-managed (Orion).  
2. Must belong under authenticated client’s parent Account → Client Entity children.  
3. Exclude orphans not linked to the CRM household.  
4. Orion wins on account-number duplicates vs eMoney ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers)).  
5. This delivery: show all household FAs (FAR per-person filter is out of scope).

---

## 4. Allocation (`portfolio_orion`) — Salesforce only

Middleware reads allocation slices from SF for:

| Level | Dimension |
|---|---|
| Household | by category |
| Account (`scope_entity_id` = FA) | by category |

Rules:

- **Without** remapping eMoney classes ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)).
- Household and account use the **same** category codes.
- **Class slices are not read, not projected and not served.** Asset Class Allocation was removed by the client on 2026-09-02 (*“Asset Class Allocation - Remove.”*). The allocation response has **no class member at all** — it was deleted at OpenAPI 2.0.1 ([CHANGELOG 1.1.1](/05-specs/07-portfolio/changelog/)). Callaway is **not** asked to supply class rollups, and supplying them changes nothing.
- If SF lacks category slices → `unavailable`; do not invent categories.  
- Unclassified value in an explicit **Unclassified** slice when SF supplies it.

See [02-specify.md P-02](/05-specs/07-portfolio/02-specify/#p-02--see-orion-asset-allocation) and [data-model.md §3.6](/03-data/data-model/).

---

## 5. Holdings (positions) — Salesforce only

Middleware reads position rows from SF for each managed FA:

| Field | SF source (TBD) |
|---|---|
| Name | `FinServ__FinancialHolding__c` security name |
| Symbol | Symbol / ticker field |
| Quantity | Units |
| Price | Unit price |
| Market value | Market value |
| Change % | Change % field |
| Category code | Orion category classification |
| Class code | Orion class classification |
| Is alternative | Alternative flag |
| As-of | Holding as-of |
| Parent FA lookup | `FinServ__FinancialHolding__c.FinServ__FinancialAccount__c` (TBD confirm with OnePoint) |

Rules:

- Return only holdings for FAs in the client’s visible managed set.  
- `weight_pct` computed in middleware: holding market value ÷ account market value (**P-04**).  
- If SF has no holding rows for an account → holdings status `unavailable`; do not invent rows.  
- Category/class codes on holdings must match allocation taxonomy codes (**P-02**).

See [02-specify.md P-06](/05-specs/07-portfolio/02-specify/#p-06--see-account-holdings) and [data-model.md §3.4](/03-data/data-model/).

---

## 6. Performance series — Salesforce only

Salesforce is the **fallback** source; the Orion API scheduled pull is primary ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)). Where Salesforce serves performance, middleware reads it at **household and account** level for exactly two timeframes — **`YTD` and `LAST_YEAR` (Prior Full Year)**. The 1M / 3M / 6M / 1Y / 3Y set was withdrawn by the client on 2026-09-02:

| Field | SF source (TBD) |
|---|---|
| Date | Performance point date |
| Market value | Market value at date |
| Return % | Return % (absent when unavailable) |
| Timeframe | Request param (`YTD` or `LAST_YEAR`) mapped to SF series |
| Period return % | Single return for the whole period — the figure the **P-11** bar chart plots; absent when unavailable |
| As-of | Sync / snapshot timestamp |

Rules:

- Return series only for FAs in the client’s visible managed set; the household level is the roll-up across that set.
- If SF has no series for a timeframe → status `unavailable` for that timeframe; do not invent points, and do not invent a period return.
- A missing period return is an **omitted bar** in **P-11**, never a zero bar.
- Unavailable performance does not block account summary (**P-04**).

See [02-specify.md P-05](/05-specs/07-portfolio/02-specify/#p-05--see-portfolio-and-account-performance), [02-specify.md P-11](/05-specs/07-portfolio/02-specify/#p-11--see-the-performance-bar-chart) and [data-model.md §3.5](/03-data/data-model/).

---

## 7. Test data (sandbox)

| Household | Purpose |
|---|---|
| A — 2+ managed FAs, performance fields populated | P-01 / P-03 happy |
| A — household category allocation rollups | P-02 household |
| A — per-account category allocation rollups | P-02 account |
| A — holding rows on 1+ managed FAs | P-06 happy |
| A — performance series on 1+ managed FAs | P-05 happy |
| B — no managed FAs | Empty state |
| C — FA also present in eMoney | Appears on Portfolio only |
| D — `portfolio_enabled` false | Tab hidden |
| E — `portfolio_performance_chart` false on an otherwise healthy household | **P-11** chart omitted, allocation unchanged |
| F — YTD performance present, Last Year absent | **P-11** draws one bar, not a zero bar |

---

## 8. Done when

- [ ] FA list + balances readable for demo households  
- [ ] Custodian names resolve  
- [ ] Household allocation by category from SF (**class rollups not required**)
- [ ] Account allocation by category from SF (**class rollups not required**)
- [ ] Holding rows readable for demo accounts (or explicitly unavailable)
- [ ] Performance readable for demo households **and** accounts, `YTD` and `LAST_YEAR`, series **and** period return (or explicitly unavailable)
- [ ] Feature flags togglable, including `portfolio_performance_chart` — **default checked**  
- [ ] Masked account numbers only on API responses  
