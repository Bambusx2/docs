---
title: "E07 Portfolio — Client Overview"
---

> Discovery package entry for E07. Orion-managed AUM — household summary, allocation (category), managed accounts, account summary, household + account performance and the performance bar chart, holdings, and Home portfolio context.  
> Behaviour SoT: [02-specify.md](/05-specs/07-portfolio/02-specify/) — specify wins if this overview and specify disagree.  
> Not included: Sprint plans, task lists, GWT suites, separate UAT files, runbooks (delivery / QA own those after handoff).  
> Shared conventions: [specs README](/05-specs/readme/) (MoSCoW, package shape, Discovery DoD, dependency graph).

| | |
|---|---|
| Status | Discovery locked |
| Package version | 1.1.0 |
| Date | 2026-09-11 |
| Specify | [02-specify.md](/05-specs/07-portfolio/02-specify/) (stories + NFRs) |
| API contract | [05-contracts/openapi.yaml](/05-specs/07-portfolio/05-contracts/openapi/) |
| Salesforce contract | [05-contracts/salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| Orion (global) | [orion.md](/04-integrations/orion/) |
| Depends on | [E03 Configuration](/05-specs/03-configuration/01-overview/) *(soft calendar: after E06)* |
| Unlocks | Soft — Home `portfolio_orion` context ([E04](/05-specs/04-home/01-overview/)); Planning NW merge clarity ([E08](/05-specs/08-planning/01-overview/)); Release gate ([E11](/05-specs/11-release/01-overview/)) |
| Changelog | [CHANGELOG.md](/05-specs/07-portfolio/changelog/) |

Global context: [prd.md](/product/prd/) · [architecture.md](/02-architecture/architecture/) · [constitution.md](/01-constitution/constitution/) · [data-model.md](/03-data/data-model/) §3

> **Revised 2026-09-11 (1.1.0)** — client scope decision confirmed by email on **2026-09-02**: no YTD performance on the summary or account surfaces, Asset Class Allocation removed, performance narrowed to YTD + Last Year at household *and* account level, and a flagged two-bar performance chart added (**P-11**). The email was never posted to Slack and the Slack thread reads the other way — **do not re-derive this scope from Slack**. Full authority note and quotes: [02-specify.md §Revision 1.1.0](/05-specs/07-portfolio/02-specify/#revision-110--client-scope-decision-of-2-september-2026).

Handoff: Build from [02-specify.md](/05-specs/07-portfolio/02-specify/) + OpenAPI + [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/). **Balances, accounts and allocation are Salesforce Tier A** (Orion Data Sync / OASP); **holdings and performance come from the scheduled Orion API pull** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) — never on the request path, never invent balances, allocation, holdings, or performance. Stub with fixtures / `unavailable` until [status.md](/04-integrations/status/) clears SF field maps. Raise product gaps as ADRs.

---

## 1. Problem

Clients need a clear view of **OnePoint-managed AUM** — how much they have with the firm, how it is allocated, which accounts they hold, and how each account has performed — **independent of eMoney planning**, with an honest **data as of** on every figure.

Without this pack:

- Home cannot show a trustworthy Orion allocation teaser  
- Planning and Portfolio taxonomies get mixed or remapped incorrectly  
- Missing SF holdings/performance gets coerced to zeros and erodes trust  

E07 establishes the managed-asset surface: **Salesforce is the only read path; Orion is attribution and upstream sync, not a live API from Neopix; Portfolio never includes held-away or net worth; allocation scope is `portfolio_orion` only** ([ADR-001](/01-constitution/constitution/#adr-001--middleware-as-the-only-mobile-data-plane), [ADR-003](/01-constitution/constitution/#adr-003--no-orion-connect-api-in-neopix-scope), [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only), [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes), [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio)).

---

## 2. Outcomes

| Measure | Target | Evidence |
|---|---|---|
| Summary + accounts | Total market value (+ YTD realized G/L when flagged); managed account list matches sandbox expectation; **no YTD performance figure on either** | §8 Path 1 · **P-01**, **P-03** |
| Allocation | Household and account; by **category** only; same codes; no invented slices | §8 Path 1–2 · **P-02** |
| Account drill-down | Summary, performance (YTD + Last Year), and holdings independently; missing → `unavailable` | §8 Path 2 · **P-04**–**P-06** |
| Performance chart | Two bars (YTD, Last Year) under Asset Category Allocation, household and account, flag on by default | §8 Path 2 · **P-11** |
| Home context | `portfolio_orion` allocation **by category** only; still available when planning is off | §8 Path 3 · **P-07** · [ADR-029](/01-constitution/constitution/#adr-029--home-without-emoney) |
| Flag gating | Tab and Home context omitted when `portfolio_enabled` false | §8 Path 1 · [CFG-04](/05-specs/03-configuration/02-specify/#cfg-04--publish-the-domain-option-catalog) |
| Honest timestamps | Every monetary / performance / allocation figure carries `dataAsOf` | **NFR-02** · [ADR-004](/01-constitution/constitution/#adr-004--daily-data-cadence-and-data-as-of) |

---

## 3. Scope summary

Story MoSCoW tags use definitions in [specs README](/05-specs/readme/#moscow). Full acceptance criteria: [02-specify.md](/05-specs/07-portfolio/02-specify/).

### In scope (Must)

- Portfolio summary: total market value; YTD realized gain/loss when `portfolio_ytd_realized_gl` is on (**P-01**)  
- Asset allocation: household and account; **by category only** (**P-02**)  
- Managed account list — **without YTD return** (**P-03**)  
- Account summary — **without YTD return** (**P-04**); **household and account performance over YTD + Last Year** (**P-05**); account holdings (**P-06**)  
- **Performance bar chart — two bars, household and account, behind `portfolio_performance_chart`, defaulted on (P-11)**  
- Home portfolio allocation context — category only (**P-07**)  
- Flag gating and `dataAsOf` on all figures  

### Out of scope (Won't)

| Item | Story / note |
|---|---|
| Tax lots / holding deep drill | P-08 |
| Transactions / activities | P-09 |
| Benchmark comparison | P-10 |
| Live Orion Connect from Neopix | [ADR-003](/01-constitution/constitution/#adr-003--no-orion-connect-api-in-neopix-scope) |
| eMoney / held-away / net worth on Portfolio | [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) — owned by [E08](/05-specs/08-planning/01-overview/) |
| Merging `portfolio_orion` with planning taxonomies | [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) |
| **Asset Class Allocation** | Removed by the client 2026-09-02 — not deferred, not flagged (**P-02**) |
| **YTD performance on Total Value and on Investment Accounts** | Removed by the client 2026-09-02 — *“not a feature flag, just removed completely”* (**P-01**, **P-03**, **P-04**) |
| **Performance periods other than YTD and Last Year** | Out — 1M / 3M / 6M / 1Y / 3Y withdrawn 2026-09-02 (**P-05**) |
| Orion portal extras beyond prototype scope | [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) |

### Product constraints

| Constraint | Detail |
|---|---|
| Scope lock | Prototype scope plus the 2026-09-02 client decision — [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) Accepted · **amended 2026-09-11**; Orion portal extras (transactions, benchmarks, tax lots) stay Won't (**P-08**–**P-10**) |
| Data source | Balances / accounts / allocation from Salesforce (Orion Data Sync / OASP); **holdings and performance from the scheduled Orion API pull** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) — [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| Domain scope | Orion-managed AUM only — not eMoney, not net worth, not held-away ([ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only)) |
| Allocation taxonomies | `portfolio_orion` separate from planning — never merged ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)). **Category only** since 2026-09-02; the response carries no class dimension — deleted at OpenAPI 2.0.1, [CHANGELOG 1.1.1](/05-specs/07-portfolio/changelog/) |
| Performance periods | **YTD and Last Year (Prior Full Year) only**, at household *and* account level (2026-09-02) |
| Live data | Synced snapshots with `dataAsOf` — not live Orion Connect ([ADR-003](/01-constitution/constitution/#adr-003--no-orion-connect-api-in-neopix-scope), [ADR-004](/01-constitution/constitution/#adr-004--daily-data-cadence-and-data-as-of)) |
| Account visibility | All Orion FAs under the CRM parent household; per-person FAR filtering is out of this delivery ([data-model.md §14](/03-data/data-model/)) |
| Duplicate accounts | Orion wins over eMoney on duplicate account numbers ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers)) |
| Missing data | `unavailable` or omit — never invent zeros for allocation, holdings, or performance (**NFR-03**) |
| YTD realized G/L | Flag-gated by `portfolio_ytd_realized_gl`; omit when absent ([ADR-033](/01-constitution/constitution/#adr-033--ytd-realized-gainloss-card)) |
| Naming | Tab **OnePoint BFG Portfolio** with **Powered by Orion** attribution |
| Flags | `portfolio_enabled`, `portfolio_ytd_realized_gl`, `portfolio_performance_chart` (**defaulted on**) ([CFG-04](/05-specs/03-configuration/02-specify/#cfg-04--publish-the-domain-option-catalog)) |
| UI | Figma is layout authority; specify defines data and business rules only |

---

## 4. What the client must provide

| Item | Owner | Needed before |
|---|---|---|
| SF Orion account list + balances (sandbox household) | Callaway | §8 Path 1 live demo |
| Category + class allocation mapping (household + account) | OnePoint / Callaway | Allocation demo (**P-02**) |
| SF holdings rows on managed FAs | Callaway / OnePoint | Holdings demo (**P-06**) |
| SF performance series on managed FAs | Callaway / OnePoint | Performance demo (**P-05**) |
| YTD realized G/L field + firm toggle intent | OnePoint | Flag-gated **P-01** card |
| **Written answer: is *YTD realized gain/loss* part of the “YTD Performance info” removed from Screen 1?** | OnePoint | Resolving **P-01** `ytdRealizedGainLoss` and **P-04** `ytdGainLoss` |
| **`Portfolio_Performance_Chart__c` (or agreed field) on `Mobile_Feature_Flags__c`, defaulting checked** | Callaway | **P-11** flag resolution |
| Pack overview available for client reference | Neopix | As needed |

Operational blockers: [status.md](/04-integrations/status/). Missing holdings/performance/allocation maps authorize `unavailable` — not invented values.

---

## 5. Assumptions

1. Portfolio shows **Orion-managed AUM only**; Planning owns eMoney / net worth / held-away ([ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only)).  
2. Portfolio remains usable when `planning_enabled` is false ([ADR-029](/01-constitution/constitution/#adr-029--home-without-emoney)).  
3. All Must stories (**P-01**–**P-07**) read from the middleware cache. Accounts, balances and allocation are fed from Salesforce Tier A; **holdings and account performance are fed by the scheduled Orion API pull** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data), 25 Aug — supersedes ADR-003). Neither path is ever called from a request; Salesforce remains the served value until shadow ingest confirms the two agree.  
4. Effective flags come from [E03](/05-specs/03-configuration/02-specify/) **CFG-04** / `/me`.  
5. Home shell and composite `/home` DTO come from [E04](/05-specs/04-home/01-overview/); this pack owns the `portfolio_orion` category teaser slice.  
6. SF field accuracy (Orion↔SF sync) is a client / Callaway concern; Neopix does not invent supplemental holdings ([ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary)).

---

## 6. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| SF holdings or performance not hydrated | Blank account facets | Status `unavailable` for **P-05** / **P-06**; balances still available (**NFR-03**) |
| Category vs class taxonomy gaps | Incomplete allocation UI | Per-dimension `unavailable`; slices are not invented |
| YTD realized G/L not populated | Misleading zero G/L | Field gated by `portfolio_ytd_realized_gl`; omit when absent ([ADR-033](/01-constitution/constitution/#adr-033--ytd-realized-gainloss-card)) |
| Mixing Portfolio with Planning taxonomies | Wrong client story | Dual scopes never merged ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)) |
| Pressure to match full Orion portal | Scope creep | [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) locks scope; **P-08**–**P-10** Won't |
| Scope re-derived from the Slack thread | Rebuilds the removed YTD / class surfaces — **this has already happened once** | The 2026-09-02 client email governs and is quoted in full in [02-specify.md §Revision 1.1.0](/05-specs/07-portfolio/02-specify/#revision-110--client-scope-decision-of-2-september-2026); Slack is not a source for it |

---

## 7. Cross-pack hooks

| Hook | Relationship | Doc |
|---|---|---|
| Configuration | `portfolio_enabled`, `portfolio_ytd_realized_gl`, `portfolio_performance_chart` | [03-configuration CFG-04](/05-specs/03-configuration/02-specify/#cfg-04--publish-the-domain-option-catalog) |
| Home | `portfolio_orion` category context | [04-home/01-overview.md](/05-specs/04-home/01-overview/) |
| Planning / net worth | Separate domain; Orion wins on duplicate account numbers | [08-planning](/05-specs/08-planning/01-overview/) · [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers) |
| Entities | Accounts, holdings, performance, allocation | [data-model.md §3](/03-data/data-model/) |
| Global Orion | Reference / attribution; not live Neopix API | [orion.md](/04-integrations/orion/) |
| SF pack | Field maps and visibility | [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| Release | Portfolio before / with Planning wave | [11-release](/05-specs/11-release/01-overview/) · [specs README](/05-specs/readme/) |

---

## 8. Acceptance demo

These three paths are the **client acceptance bar** for E07. Field lists and status rules live in [02-specify.md](/05-specs/07-portfolio/02-specify/).

### Path 1 — Summary + accounts + allocation

1. Sandbox household with Orion FAs; `portfolio_enabled` on.  
2. Portfolio — total market value and YTD realized G/L when flagged (**P-01**); account list (**P-03**). **No YTD performance figure on either surface.**  
3. Household allocation by category (**P-02**). **No Asset Class Allocation anywhere.**  
4. Two-bar performance chart (YTD, Last Year) under the category allocation, on by default (**P-11**).  
5. Flag off — tab and Home portfolio context **hidden**.

### Path 2 — Account drill-down

1. Open an account — summary balances + `dataAsOf` (**P-04**).  
2. Account allocation by category (**P-02**).  
3. Performance for **YTD and Last Year only** (**P-05**), and the same two-bar chart as the household screen (**P-11**) — *“same experience … individual investment accounts”*.  
4. Holdings list with weights (**P-06**).  
5. Missing facet → `unavailable`; other facets still usable. A missing period is an omitted bar, never a zero bar.  
6. `portfolio_performance_chart` off → chart omitted, allocation otherwise unchanged (**P-11**).

### Path 3 — Home

1. Home `portfolio_orion` context shows category allocation → opens Portfolio (**P-07**).  
2. With `planning_enabled` off, portfolio context remains available.

---

## 9. Discovery Definition of Done

Complete shared DoD in [specs README](/05-specs/readme/#discovery-definition-of-done), plus:

- [ ] [02-specify.md](/05-specs/07-portfolio/02-specify/) **P-01**–**P-07** and **P-11** accepted; Won't **P-08**–**P-10** acknowledged  
- [ ] NFRs accepted (latency, `dataAsOf`, no invented values, PII masking)  
- [ ] Contracts reviewed — [OpenAPI](/05-specs/07-portfolio/05-contracts/openapi/), [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/)  
- [x] Neopix Portfolio Figma reviewed   
- [ ] §8 Paths 1–3 agreed as client demo bar  
- [ ] Open items have owners and blocks-build Y/N  

### Open items

| Item | Owner | Blocks build? |
|---|---|---|
| SF holdings + performance field map + demo rows | Callaway / OnePoint | Partial — `unavailable` OK for build |
| Category/class field map (household + account) | OnePoint / Callaway | Partial — `unavailable` OK for build |
| YTD realized G/L + firm toggle | OnePoint | N — flag-gated |
| **Is *YTD realized gain/loss* the “YTD Performance info” removed from Screen 1?** The 2026-09-02 email does not settle it. Card (**P-01**) and `ytdGainLoss` (**P-04**) ship as specified at 1.0.0 until OnePoint answers in writing | OnePoint | N — both ship as-is meanwhile |
| **`portfolio_performance_chart` Salesforce field name + checked default** — not yet in the Callaway export | Callaway | Partial — absent field resolves the key **on**, so **P-11** builds |
| ~~**Does `LAST_YEAR` mean prior calendar year or prior full performance year?**~~ **Closed 2026-12-04:** confirmed as the previous **calendar** year at the client meeting of 2026-12-02 (Fathom notes); its figures come from Orion by default (**P-05**, performance source setting) | OnePoint / Callaway | N (closed) |
| **Does the Home teaser gain the P-11 chart?** The email addresses Portfolio screens 1–3 only; Home is unchanged (**P-07**) | OnePoint | N |
| **Figma re-approval for the three revised screens** — removals and the new chart are material changes under [AGENTS.md](/agents/) design change control | Neopix / OnePoint | N — behaviour is specified; layout follows |
| Portfolio Figma | Neopix | Re-approval needed for 1.1.0 screens |

---

## 10. Build baseline

This pack is part of the locked discovery baseline for build. Domain behaviour is governed by linked specifies where present — those specifies win. Figma is layout authority for build ([AGENTS.md](/agents/)). Behaviour changes update specify (and ADR/PRD if needed) before code.


---

Related: [Specify](/05-specs/07-portfolio/02-specify/) · [OpenAPI](/05-specs/07-portfolio/05-contracts/openapi/) · [Salesforce](/05-specs/07-portfolio/05-contracts/salesforce/) · [specs README](/05-specs/readme/) · [CHANGELOG](/05-specs/07-portfolio/changelog/)
