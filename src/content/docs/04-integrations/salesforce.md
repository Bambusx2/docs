---
title: "Integration — Salesforce (Tier A)"
---

> ADRs: [ADR-002](/01-constitution/constitution/#adr-002--salesforce-tier-a-default-source) · [ADR-006](/01-constitution/constitution/#adr-006--all-advisor-and-admin-configuration-in-salesforce) · [ADR-007](/01-constitution/constitution/#adr-007--okta-invite-via-middleware) · [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution) · [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary)  
> Entities: [data-model.md](/03-data/data-model/) · Status: [status.md](/04-integrations/status/)

Last updated: July 17, 2026

---

## 1. Purpose & scope

Purpose: Salesforce is the **default Tier A** data plane for the mobile middleware — identity graph, managed accounts, balances, holdings/performance (when present), Account Team, feature flags, invite metadata, and planning facts landed from eMoney → SF.

### In scope (this delivery)

- Scheduled Salesforce REST **read** sync → middleware cache  
- Limited **write-back** (invite / login / legal / profile-proposal events)  
- Preference / feature-flag objects + LWC config (Callaway)  
- SF-triggered invite call-out to middleware  

### Out of scope (this delivery)

- Mobile calling Salesforce directly ([ADR-001](/01-constitution/constitution/#adr-001--middleware-as-the-only-mobile-data-plane))  
- Salesforce as Insights CMS ([ADR-017](/01-constitution/constitution/#adr-017--insights-v1--rsswebsite-feed))  
- Document binary storage in SF ([ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path))  

---

## 2. Ownership

| Party | Owns |
|---|---|
| Neopix | Sync job, cache, field-gap analysis, invite API consumed by SF |
| Callaway | Field map, preference objects, LWC, invite actions, permission sets, sandbox packaging |
| OnePoint | SF sandbox/prod orgs, data quality, Orion/eMoney accuracy **in SF** |

SOW: [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary).

---

## 3. Trust boundary & credentials

- Middleware uses a **Salesforce integration user** (or Connected App) for REST sync.  
- Sync credentials: **read** on Tier A objects; write only on agreed portal fields (invite status, last login, terms, Auth0 subject, profile proposal updates).  
- SF → middleware invite call-out uses a **service bearer** (named credential) — never end-user Auth0 tokens.  
- No Orion or eMoney Tier B credentials stored for the SF sync path.  

---

## 4. Data flow

```mermaid
sequenceDiagram
    participant Orion as Orion
    participant EMoney as eMoney
    participant SF as Salesforce
    participant Sync as MW sync job
    participant Cache as MW cache
    participant App as Mobile

    Orion->>SF: Daily OASP sync
    EMoney->>SF: Daily planning sync preferred
    Sync->>SF: REST query Tier A
    SF-->>Sync: Objects / fields
    Sync->>Cache: Upsert
    App->>Cache: Via MW API
```

Invite / write-back: [auth0.md](/04-integrations/auth0/) · [architecture.md](/02-architecture/architecture/).

---

## 5. Sync cadence & `data_as_of`

| Item | Rule |
|---|---|
| Cadence | Daily, after client Orion/eMoney → SF jobs (~post **7 AM ET**) ([ADR-004](/01-constitution/constitution/#adr-004--daily-data-cadence-and-data-as-of)) |
| Client UI | Show per-domain **data as of** from sync metadata (`GET /meta/data-as-of`) |
| On-demand | Not required for financial domains this delivery; stub/fixture until sync ready |

---

## 6. Objects & fields

Canonical maps: [data-model.md](/03-data/data-model/). Prefer Callaway sandbox export API names (external resource: Salesforce data-model export) when they differ from docs.

| Domain | Typical SF objects | Spec pack |
|---|---|---|
| Identity / invite / profile proposals | Person `Account`, portal write-backs, `Mobile_Profile_Proposal__c` | [E02 salesforce.md](/05-specs/02-users/05-contracts/salesforce/) |
| Feature flags | Preference / `Mobile_Feature_Flags__c` pattern | [E03 salesforce.md](/05-specs/03-configuration/05-contracts/salesforce/) |
| Team | `AccountTeamMember` (+ `Mobile_Client_Facing__c` / `Mobile_Scheduling_Enabled__c` TBD) | [E05 salesforce.md](/05-specs/05-my-team/05-contracts/salesforce/) |
| Portfolio | FA, holdings, performance, allocation rollups | [E07 salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| Planning | `Planning_Overview__c`, goals, expenses, `Linked_Account__c` (+ `Relink_Url__c` TBD) | [E08 salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) |

Holdings: required from SF for Portfolio ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)). If empty → empty list / `unavailable` — do not invent.

Effective flags: [E03 resolution.md](/05-specs/03-configuration/05-contracts/resolution/) ([ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution)).


### 6.1 The `/mobile/v1` resources

Callaway exposes four Apex REST resources under `/services/apexrest/mobile/v1/`. All are **POST**, all
take a **batch** (`accountIds` or `personAccountIds`), and all answer `400 INVALID_REQUEST` on a
missing or malformed id. Household-scoped rows echo `requestedAccountId`, `accountId` and
`accountName` for correlation; `person-details` answers with Person Account identity fields instead
and carries no `accountName`.

| Resource | Purpose | Middleware |
|---|---|---|
| `team` | Client-facing advisory team | ✅ consumed |
| `configuration` | Per-household features | ✅ consumed |
| `person-details` | Person Account profile / contact | ✅ consumed |
| **`financial-accounts`** | **Portfolio rollups, custodied accounts, eMoney planning** | ❌ **not consumed** |

**`person-details.orionHouseholdIds`** (2026-12-02; replaces `orionHouseholdId`, which is **removed**). The household's Orion households, which OnePoint calls **client entities**: a JSON array of bare Orion household ids as strings, usually one to three, sometimes a dozen. It is a **household** attribute: every Person Account of one household carries the same list (sandbox, 2026-12-02: both members of `001Vr00000umhsxIAA` sent the same three ids). Empty or `null` when the household has no Orion household. Middleware stores the list on the household ([data-model §1.1](/03-data/data-model/#11-clientaccount)) and keys the Orion pull on it ([orion.md §4](/04-integrations/orion/#4-data-flow)). Sample:

```json
{ "sfPersonAccountId": "001Vr00000un1FPIAY", "householdId": "001Vr00000umhsxIAA", "orionHouseholdIds": ["10824", "26102", "31072"] }
```

*Superseded:* `orionHouseholdId` (2026-10-27 to 2026-12-02) carried one id, from the household Account's `Orion_Household_Id__c`. That is the wrong field for a household with more than one Orion household, and Callaway removed it.

**`team` resolves membership through `Related_Division__c`**, a Public Group, with the primary advisor
being that Division's active Owner rather than a field on `User`. Worth recording because the July 29
workshop named Related Division as the likely linkage and left it unconfirmed; this design is the
confirmation.

### 6.2 `financial-accounts` — the one nothing reads yet

Two parallel sections per household row:

- **`portfolio`** — `householdBalance`, `managedHouseholdValue`, `householdNetWorth` (added
  October 2026 — Orion AUM + eMoney net worth less `managed_in_orion` accounts; [ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)), `householdCashBalance`,
  `unrealizedGainLoss`, `realizedGainLossYtd`, a `performance` block (`asOf`, `mtd`, `qtd`, `ytd`,
  `oneYear`, `threeYear`, `fiveYear` as decimal fractions), and **`financialAccounts[]`**.
- **`financialPlanning`** — `plan` (net worth, probability, Monte Carlo bands, disclaimer), `goals[]`
  and `expenses[]`, sourced from eMoney via `FinancialPlan` / `FinancialGoal` / `PartyExpense`.

Each entry of `financialAccounts[]` carries `financialAccountId`, `displayName`,
`accountNumberMasked`, `accountType`, `registrationType`, `marketValue`, `currency`, `ytdReturnPct`,
`ytdGainLoss`, `custodian`, `isManaged`, `status`, `asOf`.

**This is the account list an advisor would check before activating a client**, so it is the resource
the advisor preview needs and the one it does not have
([ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite)
scope). It also spans two packs — `portfolio` is [E07](/05-specs/07-portfolio/01-overview/),
`financialPlanning` is [E08](/05-specs/08-planning/01-overview/) — so consuming it is not one
pack's decision.

**Mask width — settled by [ADR-059](/01-constitution/constitution/#adr-059--account-numbers-are-masked-to-three-digits).**
The resource returns four digits (`****6789`); the 13 Aug security review asked for three, and that
decision had never been promoted. **Middleware masks to three and does not wait for the resource to
change** — it truncates what it receives and never widens a mask. Callaway should still narrow it at
source when convenient, but the guarantee no longer depends on that happening.

---

## 7. Failure modes

| Failure | Client / advisor behaviour |
|---|---|
| Sync job fails | Keep last good cache; surface stale `data_as_of`; ops alert |
| Object/field missing | Domain `unavailable` or empty; log field gap — never fabricate |
| Invite call-out fails | SF must not mark invite success; show middleware error to advisor |
| Write-back fails (last login) | Login still succeeds; retry write-back; ops visibility |

---

## 8. Environments

| Env | SF | Middleware |
|---|---|---|
| `dev` | Fixtures / mocks | Local fixtures |
| `staging` | OnePoint sandbox (refreshed + FSC) | Sync against sandbox |
| `prod` | Production org | Production sync |

---

## 9. Done checklist

- [x] Integration user + Connected App in sandbox — in use since Aug 2026; middleware runs live against the Callaway sandbox with `SalesforceProvider=Rest`, and the `/services/apexrest/mobile/v1/*` resources answer through it  
- [ ] Named credential for invite call-out  
- [ ] Sync covers identity, FA, flags, team; holdings/performance when present  
- [ ] Write-back fields deployed (Callaway package)  
- [ ] `data_as_of` exposed per domain  
- [ ] Golden client readable end-to-end  

---

## 10. Pack consumers

| Pack | Contract / notes |
|---|---|
| [E02 Users](/05-specs/02-users/01-overview/) | [salesforce.md](/05-specs/02-users/05-contracts/salesforce/) — invite, profile, legal write-backs |
| [E03 Configuration](/05-specs/03-configuration/01-overview/) | [salesforce.md](/05-specs/03-configuration/05-contracts/salesforce/) · [resolution.md](/05-specs/03-configuration/05-contracts/resolution/) |
| [E05 Your Team](/05-specs/05-my-team/01-overview/) | [salesforce.md](/05-specs/05-my-team/05-contracts/salesforce/) — Account Team |
| [E07 Portfolio](/05-specs/07-portfolio/01-overview/) | [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) |
| [E08 Planning](/05-specs/08-planning/01-overview/) | [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) |
| [E04 Home](/05-specs/04-home/01-overview/) · [E10 Action Required](/05-specs/10-alerts/01-overview/) | Consume Tier A via other packs’ APIs |

Pack `05-contracts/salesforce.md` files are **domain work packages** under this global contract.
