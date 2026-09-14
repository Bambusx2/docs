---
title: "Integration — Orion (Salesforce base + scheduled API pull)"
---

> ADRs: [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) · [ADR-003](/01-constitution/constitution/#adr-003--no-orion-connect-api-in-neopix-scope) *(superseded)* · [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers) · [ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source) · [ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow) · [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) · [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary)  
> Entities: [data-model.md §3](/03-data/data-model/) · Pack: [E07](/05-specs/07-portfolio/01-overview/) · Status: [status.md](/04-integrations/status/)

Last updated: September 9, 2026

---

## 1. Purpose & scope

Purpose: Orion is the system of record for **managed** portfolio AUM.

**Two paths since [ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) (25 Aug).** Salesforce remains the base and carries accounts, balances, allocation and everything identity-adjacent. **Holdings and account performance are pulled from the Orion API on a daily schedule**, because the record volume is what kept them thin in Salesforce. Neopix still never calls Orion on the request path — the pull runs in a worker, and mobile reads only what has already landed in our cache.

### In scope (this delivery — Neopix)

- Consume SF objects for managed accounts, balances, allocation (`portfolio_orion`)  
- **Scheduled Orion API pull** for holdings and account performance — `IOrionGateway` port, daily resumable `OrionSyncWorker`, per-endpoint cursors, chunked ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data))  
- **Shadow ingest first** — pull, store and compare against the Salesforce values without serving; the precedence rule comes from the divergence report, not from assumption  
- Dedupe: Orion wins on duplicate account numbers vs eMoney ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers))  
- Portfolio UI stick to prototype / agreed surfaces ([ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio))  

### Out of scope (this delivery — Neopix)

- **Request-path** Orion calls from middleware or mobile — the pull is batch only ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data) clause 1)  
- Tier B: a direct eMoney API client. Planning data still arrives through Salesforce ([ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow))  
- Tax-lot drill-down, activities/transactions, nested benchmark tabs (Won't until ADR-044 says otherwise)  

---

## 2. Ownership

| Party | Owns |
|---|---|
| OnePoint | Orion → SF sync accuracy; holdings/performance presence in SF |
| Callaway | SF object/field packaging; FSC licenses |
| Neopix | SF → cache sync; **Orion API batch ingest**; Portfolio API; divergence and field-gap reporting |

**The exploration credentials are still exploration credentials.** ADR-064 authorises a production service account; it does not retro-authorise the one already shared. The account Pat issued is unconfirmed as sandbox and unconfirmed as an API user — an Orion portal checkbox — and stays gap-analysis-only until Callaway confirms both.

SOW: [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary).

---

## 3. Trust boundary & credentials

- **No Orion API secrets in the mobile app**, ever — mobile reads middleware only ([ADR-001](/01-constitution/constitution/#adr-001--middleware-as-the-only-mobile-data-plane)).  
- Middleware holds **one Orion service account**: an Advisor-level user in the API/Integrations Role whose password does not expire. Vault storage, and its household visibility **defines the data boundary** — verify the coverage, do not assume it.  
- A non-expiring credential in our runtime reopens [architecture.md §9](/02-architecture/architecture/) and is a **security-review gate, not a line item**.  
- Holdings for the whole book are now ours to hold: encryption at rest, a retention rule, and **no holdings in logs**.  

---

## 4. Data flow

```mermaid
flowchart LR
    Orion[Orion] -->|OASP daily| SF[Salesforce]
    Orion -->|API daily pull: holdings, performance| MW[Middleware cache]
    SF -->|REST Tier A: accounts, balances, allocation| MW
    MW -->|REST| App[Mobile Portfolio]
```

Join on the Orion ID carried in Salesforce, exposed on Callaway's `/mobile/v1` endpoint. Where the account-level Orion ID is absent, fall back to the under-management flag ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers)) — **never to the masked account number**, which [ADR-059](/01-constitution/constitution/#adr-059--account-numbers-are-masked-to-three-digits) cut to three digits.

---

## 5. Sync cadence & `data_as_of`

| Item | Rule |
|---|---|
| Upstream Orion → SF | Client-owned daily job |
| Orion API → middleware | Neopix-owned daily pull; chunked ~50k records, ~4 parallel requests. **No published rate limits or retry guidance** — measure, do not design against assumed numbers |
| Middleware | After SF job (~post 7 AM ET) |
| Orion outage or partial pull | Serve the last good snapshot with an explicit `data_as_of` — never a blank |
| UI | Portfolio screens show **data as of** |
| Missing holdings / performance | `unavailable` / empty — never invent ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)) |

---

## 6. Objects & expectations

| Need | SF expectation | If missing |
|---|---|---|
| Managed FA list + balances | `FinServ__FinancialAccount__c` + OASP | Field gap / empty |
| Holdings rows | `FinServ__FinancialHolding__c` (or OASP equiv.) | Empty list / unavailable |
| Performance series | OASP / custom (TBD OnePoint) | Unavailable |
| Allocation `portfolio_orion` | SF rollups by category & class | Unavailable per dimension |

Field maps: [data-model.md](/03-data/data-model/) · work package: [E07 salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/).

NW: Orion AUM from SF contributes to middleware NW formula ([ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation)); Planning never uses Orion allocation taxonomy ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)).

---

## 7. Failure modes

| Failure | Behaviour |
|---|---|
| Holdings empty in SF | Empty holdings UI; do not call Orion |
| Allocation missing one dimension | That dimension `unavailable`; other may be `ready` |
| Stale sandbox | Fixture/demo data until refreshed sandbox |

---

## 8. Environments

| Env | Source |
|---|---|
| `dev` | Fixtures shaped like SF holdings/FA payloads |
| `staging` | SF sandbox (may lack holdings until OnePoint hydrates) |
| `prod` | SF prod after OnePoint confirms Orion → SF completeness |

---

## 9. Done checklist

- [ ] FA list + balances sync verified for golden client  
- [ ] Holdings field map agreed (OnePoint / Callaway) or explicit unavailable UX signed  
- [ ] Performance / allocation sources named or marked unavailable  
- [ ] No Orion Connect credentials in middleware config  
- [ ] ADR-044 Won't surfaces not built  

---

## 10. Pack consumers

| Pack | Contract / notes |
|---|---|
| [E07 Portfolio](/05-specs/07-portfolio/01-overview/) | Primary — [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| [E08 Planning](/05-specs/08-planning/01-overview/) | Orion AUM for NW only |
| [E04 Home](/05-specs/04-home/01-overview/) | Portfolio teaser from same Tier A data |
