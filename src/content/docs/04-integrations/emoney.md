---
title: "Integration — eMoney (Planning via Salesforce + WebView)"
---

> ADRs: [ADR-009](/01-constitution/constitution/#adr-009--portfolio-orion-only-planning-emoney-only) · [ADR-012](/01-constitution/constitution/#adr-012--no-emoney-gauge-embeds) · [ADR-020](/01-constitution/constitution/#adr-020--emoney-contract-signed-tier-b-candidate) · [ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow) · [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation) · [ADR-040](/01-constitution/constitution/#adr-040--institution-first-emoney-linking) · [ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry) · [ADR-042](/01-constitution/constitution/#adr-042--account-nickname-write-back) · [ADR-043](/01-constitution/constitution/#adr-043--real-estate--zillow-home-value) · [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary)  
> Entities: [data-model.md §4](/03-data/data-model/) · Pack: [E08](/05-specs/08-planning/01-overview/) · Status: [status.md](/04-integrations/status/)

Last updated: July 17, 2026

---

## 1. Purpose & scope

Purpose: eMoney powers **Planning** (when enrolled). Preferred path is **eMoney → Salesforce → middleware**. Direct eMoney API (Tier B) is **out of Neopix SOW this delivery**. Institution link/relink uses **eMoney WebView** (institution-first).

### In scope (this delivery)

- Read planning facts from SF (overview, NW inputs, Monte Carlo fields, expenses, goals, linked accounts, allocation `planning_combined`)  
- Middleware **recomputes** net worth ([ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation)) — do not trust eMoney display totals. Proposed: Salesforce computes it ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)); eMoney's displayed total is still never the headline  
- Institution-first link / relink via WebView ([ADR-040](/01-constitution/constitution/#adr-040--institution-first-emoney-linking))  
- Hide Planning (and Home NW) when not enrolled ([ADR-029](/01-constitution/constitution/#adr-029--home-without-emoney))  

### Out of scope (this delivery)

- Direct Tier B eMoney API reads/writes from Neopix ([ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow))  
- eMoney gauge embeds ([ADR-012](/01-constitution/constitution/#adr-012--no-emoney-gauge-embeds))  
- Client expense edit ([ADR-039](/01-constitution/constitution/#adr-039--client-expense-edit-path) Won't)  
- Manual held-away account create ([ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry) Won't)  
- Nickname write-back ([ADR-042](/01-constitution/constitution/#adr-042--account-nickname-write-back) Won't)  
- Document vault (separate — [vault.md](/04-integrations/vault/))  

---

## 2. Ownership

| Party | Owns |
|---|---|
| OnePoint | eMoney contract, eMoney → SF sync, client data access, field accuracy |
| Callaway | SF planning objects / field packaging |
| Neopix | SF sync → Planning API; NW formula; WebView deep links; **not** Tier B API productization without change order |

SOW: [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary).

---

## 3. Trust boundary & credentials

- Middleware: **Salesforce** credentials for planning reads.  
- WebView: client authenticates to eMoney linking UX; middleware does not scrape WebView.  
- Tier B API credentials: **not** required for Neopix delivery this wave (exploration access ≠ production path).  

### 3.1 UI Components — proposed ([ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components), 2026-11-18)

eMoney supplies linking as **UI Components** (npm, `@emoneyadvisor/emui-aggregation-*`, 2.10.0 inspected), not as a hosted URL. If ADR-072 is Accepted, the trust boundary above changes as follows:

| Who | Holds | Calls |
|---|---|---|
| Middleware | OnePoint's private key (Key Vault), the main and UI Components ClientIds, the API key (server calls only), the Components API Gateway Key (handed to the device); the client's eMoney id once found | 1. **Client search**, Planning API `GET /public/v2/clients?Email=…`, main ClientId, scope `API`. Only an exact, case-insensitive match on a non-deleted client counts, and only when there is exactly one. The id is stored, so this runs once per client.<br>2. **Enrolment**, once per client, before the id is stored: `PUT /aggapi/api/v1/users/application/{id}`, and on a 404 `POST /aggapi/api/v1/users` with `userId` only. Main ClientId, scope `AggApi`. Never a Planning client create.<br>3. **Token**: client-credentials grant, RS256 client assertion (`sub` = `iss` = UI ClientId, `aud` = token URL, `userid` = the client's eMoney id), scope `AggApiUser` |
| App | The session from `POST /planning/link-session`, in memory | Middleware only |
| Components page, in the WebView | The session, passed over the bridge | eMoney's aggregation API, directly, with `Authorization: Bearer` and `apikey` (the Components API Gateway Key) |
| System browser | Nothing of ours | The bank, for OAuth logins; it returns to the app's `redirectUri` |

From eMoney, middleware reads the client's id and nothing else, and it writes nothing. Planning data and linked accounts reach the app only through eMoney → Salesforce → middleware. The email searched is never logged, and the `API`-scope token, which can read the whole book, never leaves middleware.

**Answered by eMoney, 2026-11-19:**

- The value first taken for the UI ClientId is the **Components API Gateway Key**: the components send it as `apikey` from the device, and it is not accepted at the token endpoint. The main ClientId is refused `AggApiUser` (`invalid_scope`). eMoney then issued a separate **UI Components ClientId**, which mints `AggApiUser`.
- Proved on beta the same day: the real components ran with that token, `…/aggapi/api/v1`, the Components API Gateway Key and the Planning client id as the user id.

**Questions for eMoney** (also in ADR-072):

1. **`redirectUri`**. Can it be an app deep link, must it be registered, and what is appended when the client refuses at the bank?
2. **Planning client id = aggregation user id?** The enrolment recipe creates the aggregation user with the Planning id, and on beta the components worked with it. Confirm for clients enrolled some other way.
3. **Spouses**. A client record has one primary email. Can a spouse's own email be found, and should the spouse link into the same client?
4. **Unknown user**. Which OAuth error does the token endpoint return when the `userid` is not an aggregation user? Until it is named, middleware treats **every** token error as a failure (503) and keeps the stored id, because under client credentials `invalid_grant` also means clock skew or a rejected `jti`. Once it is named, that refusal triggers one search; the same id refused again is 403 `link_unavailable` with a 15-minute pause (ADR-072, amended 2026-11-24).

Prototype: the components harness (test page, bridge, fake components and token server), outside this bundle.

---

## 4. Data flow

```mermaid
flowchart TB
    EMoney[eMoney] -->|preferred daily sync| SF[Salesforce]
    SF -->|REST Tier A| MW[Middleware]
    MW -->|recompute NW / planning DTO| App[Mobile Planning]
    App -->|WebView institution-first| LinkUX[eMoney link / relink]
    LinkUX -.->|updates land via eMoney to SF| SF
```

---

## 5. Sync cadence & `data_as_of`

| Item | Rule |
|---|---|
| eMoney → SF | Client-owned daily sync |
| Middleware | Post SF job; Planning shows `data_as_of` |
| After link / relink WebView | Expect next sync cycle (or client-defined refresh) before balances update in app |

---

## 6. Objects & rules

> **As built (26 Aug design revision).** Planning reads one bulkified resource,
> `POST /services/apexrest/mobile/v1/financial-accounts`, whose `financialPlanning` section carries
> `plan` (standard `FinancialPlan`, with `goals[]` from `FinancialGoal`) and `expenses[]` (from
> `PartyExpense`) — not the custom objects this pack originally named. Linked accounts were requested
> on 27 August as a **separate** array from `financialAccounts[]` and are not in the resource yet.
> Field-level detail: [data-model.md §4](/03-data/data-model/) · build pack:
> [E08 salesforce.md](/05-specs/08-planning/05-contracts/salesforce/).

| Concern | Rule |
|---|---|
| Managed AUM | From Orion via SF — not double-counted from eMoney ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers)) |
| De-duplication | Enforced **in Salesforce**, verified in middleware ([ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)) — the full account number never crosses the resource boundary |
| Held-away / external | eMoney → SF linked accounts |
| Allocation | `planning_combined` taxonomy only — never marry Orion classes ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)) |
| NW | Σ Orion AUM + eMoney external + insurance cash − liabilities (+ home value when synced — [ADR-043](/01-constitution/constitution/#adr-043--real-estate--zillow-home-value)). Composed per [ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) against the figures the resource actually returns; `plan.net_worth` is reconciliation-only and never served. **Proposed ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)):** `portfolio.householdNetWorth`, computed in Salesforce as Orion AUM + eMoney net worth less `managed_in_orion` accounts |
| Expenses | Read-only annual / line items from SF |
| Monte Carlo | SF-synced eMoney fields only |

Work package: [E08 salesforce.md](/05-specs/08-planning/05-contracts/salesforce/).

---

## 7. Failure modes

| Failure | Behaviour |
|---|---|
| No eMoney enrollment | Hide Planning tab; Home without NW ([ADR-029](/01-constitution/constitution/#adr-029--home-without-emoney)) |
| Partial SF field map | Unavailable sections; fixtures for demo |
| Broken linked account | Show connection status + Relink CTA (WebView) |
| WebView link abandoned | No partial invent; prior SF state remains |

---

## 8. Environments

| Env | Notes |
|---|---|
| `dev` | Planning fixtures; mock WebView URLs |
| `staging` | SF sandbox + eMoney test / golden client when provisioned |
| `prod` | After eMoney → SF field map signed |

---

## 9. Done checklist

- [ ] Planning SF objects readable for golden client  
- [ ] NW inputs present or explicitly unavailable  
- [ ] Dual allocation taxonomies verified separate from Portfolio  
- [ ] Institution-first WebView link/relink demo path  
- [ ] No Tier B API dependency in middleware config  
- [ ] Won't paths (manual, nickname, expense edit) not shipped  

---

## 10. Pack consumers

| Pack | Contract / notes |
|---|---|
| [E08 Planning](/05-specs/08-planning/01-overview/) | Primary — [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) |
| [E04 Home](/05-specs/04-home/01-overview/) | NW / planning teaser when enabled |
| [E10 Action Required](/05-specs/10-alerts/01-overview/) | May consume planning / link sync signals |
