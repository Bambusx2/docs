---
title: "OnePoint Mobile App — Data Model"
---

> Purpose: Canonical entity definitions for middleware API, Salesforce mapping, and mobile DTOs.  
> Bundle: [README.md](/readme/) · [READY.md](/ready/) · [AGENTS.md](/agents/)  
> Architecture: Tier A = Salesforce REST sync → local cache → mobile API. **Holdings and account performance arrive on a scheduled Orion API pull** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) into the same `Holding` / `PerformanceDataPoint` rows ([ADR-037](/01-constitution/constitution/#adr-037--holdings-storage-schema)) — the schema does not change, only the writer. Tier B (direct eMoney) stays out of Neopix V1 SOW ([ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow)). NW formula: ADR-038. Dual allocation taxonomies: ADR-010.  
> See also: [architecture.md](/02-architecture/architecture/), [constitution.md](/01-constitution/constitution/), [integrations/](/04-integrations/readme/).

Last updated: December 2, 2026 (§4.2 `emoney_goal_external_id` widened to 255); August 21, 2026 (ADR-052 / ADR-053 / ADR-054 — `client_links` added; §1.3 invite path split from the projection)

---

## Data classification & handling

Normative security context: [architecture §9](/02-architecture/architecture/#9-security-baseline). This section is the **data-class SoT** for what may appear where.

| Class | Examples | Mobile API | Middleware logs | Device storage |
|---|---|---|---|---|
| Public / firm content | Insights articles (non-PII) | Yes | OK | Cache OK |
| Client PII | Name, email, phone, address | Yes (need-to-know fields) | Truncate email/phone; never full SSN | Tokens only in Keychain/Keystore; no PII in AsyncStorage |
| Financial | Balances, holdings, NW, performance | Yes when flagged on | No raw dumps; ids + amounts only as required for debug with redaction policy | Display DTOs in memory; no offline financial DB this delivery unless Phase B says otherwise |
| Restricted identity | Full SSN/TIN (`Account.OASP_FSC__SSN__c`) | Never | **Never** | Never |
| SSN last-4 | — | **Never** | **Never** | **Never** — not held at all ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)) |
| Secrets | Auth0 Admin API, SF creds, vault API keys, feed auth | Never | **Never** | Never |
| Activation secrets | Invite and reset link tokens (§1.5 `client_links`) | Accepted on `POST /links/redeem`; returned in plaintext **once**, on the response that mints it | **Never** — log the link id, never the token or the provider URL | Never |
| Session | Access / refresh tokens | N/A (held by app) | Never | Keychain / Keystore only |
| Audit | Impersonation sessions | Admin APIs only | Audit store ≥ 2 years | N/A |

Rules:

1. Missing financial facts → empty list / `unavailable` / fixtures — never invent.  
2. Document binaries live in vault only — middleware may proxy short-lived URLs, not retain blobs ([ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path)).  
3. Household-wide FA visibility this delivery ([ADR-026](/01-constitution/constitution/#adr-026--householding-and-account-privacy)) does not authorize cross-parent access.  
4. Profile proposals may carry PII diffs; staff decide in Salesforce — mobile never receives another person’s login identity.  
5. **Invite and reset tokens transit Salesforce by design** — that is the invitation mechanism ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce), [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)), not an exception granted to the *Secrets* row above. Possession permits activation, so the Person Account fields carrying them are excluded from field history, reports and exports, and the value is never logged on either side. What makes this different from routing a provider set-password ticket through the CRM is narrow and checkable: the token is revocable by middleware, single-use, non-expiring, and contains no provider material. Middleware stores only the hash (§1.5).

---

## Conventions

| Column | Meaning |
|---|---|
| PK | Primary key |
| FK | Foreign key |
| UK | Unique key |
| Req | Required in production |
| Source | Upstream system **and** field path — see notation below |
Source notation
| Pattern | Meaning | Example |
|---|---|---|
| `System Object.field` | Direct map from upstream schema | `FinServ__FinancialAccount__c.FinServ__Balance__c` |
| `System Object.field (TBD)` | Expected map; pending field audit | `FinServ__FinancialHolding__c.Symbol__c (TBD)` |
| `A \ | B` | First available wins at ingest | `FinServ__FinancialAccount__c.LastUpdated__c` \| `OASP_FSC__Performance_as_of_Date__c` |
| `Middleware (computed)` | Derived in middleware; not stored upstream | `Middleware Σ FinancialAccount.market_value` |
| `Middleware` | Middleware-owned persistence only | `Middleware uuid` |
| `—` | No upstream field |  |

System prefixes: `SF` = Salesforce (sole CRM ingest for identity/flags/accounts) · `Orion` = reference only for field-gap analysis (not called by middleware) · `IdP` = OIDC ID token / user directory API (implementation: Auth0 — see §13.3) · `eMoney` = reference for planning field names · `Vault` = eMoney Vault · `InsightsFeed` = external insights feed (V1 RSS/JSON via standardized doc — see §6) · `Calendly` (scheduling adapter) · `DocuSign` · `Mobile` = device-local

ID formats: `uuid` for middleware/API; Salesforce 18-char IDs in `sf_*` fields; external system IDs in `*_external_id` fields.

Money: `decimal(19,4)` + `currency` (ISO 4217, default `USD`).  
Percent: `decimal(8,4)` stored as decimal (e.g. `0.0523` = 5.23%).  
Timestamps: UTC ISO 8601; display timezone per `ClientAccount.timezone` (default `America/New_York`).

Callaway field audit: Verified API names for `Account`, `FinServ__FinancialAccount__c`, and `OASP_FSC__Custodian__c` come from the Callaway `onepoint-bfg--test` sandbox export (**external resource**: Salesforce data-model export). Prefer that export over Orion doc defaults when they differ.

---

## Salesforce account hierarchy (observed org structure)

People are **Person Accounts** — `Account` records with `IsPersonAccount = true` (not standalone `Contact` records). Orion portfolio data uses **sibling child Accounts** under the same parent CRM Account:

```
Account (parent / CRM household)           ← middleware ClientAccount — client wrapper
│
├── Account[] (Person Account)           ← middleware ClientUser — IsPersonAccount = true
│      Account.Primary_Account__pc → parent
│
└── Account[] (Orion-synced child)       ← may map to middleware Household and/or ClientEntity — confirm with OnePoint
       │   OASP_FSC__Category__c = Household (observed); OnePoint: "Client Entity" is FA primary owner
       │
       └── FinServ__FinancialAccount__c[]  ← primary owner lookup → Client Entity Account (not Person Account)
            ├── FinServ__FinancialAccountRole__c[] (FAR) — person ↔ FA link; Related Contact often blank today
            └── FinServ__FinancialHolding__c[] — often absent in sandbox; V1 source of truth is SF Tier A ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)) — missing → empty / unavailable, do not invent
```

Workshop 6 (OnePoint): To retrieve all financial accounts for a CRM household: **parent Account → all Client Entities → all Financial Accounts**. A given household can have **multiple Client Entities**; each Client Entity groups accounts for an investment purpose and carries an Orion ID.

Terminology note: Middleware entity `Household` currently maps to the Orion-synced child `Account` (Client Entity RT, `OASP_FSC__Category__c` = `Household`). OnePoint distinguishes **Client Entity** (FA primary owner) from **household** (CRM parent). Open: confirm whether a separate `ClientEntity` middleware entity is required or whether `Household` should be renamed.

| SF layer | Middleware entity | Filter / join | Cardinality |
|---|---|---|---|
| `Account` (parent) | `ClientAccount` | Parent RT — TBD | 1 parent → N persons + N Orion children |
| `Account` (Person Account) | `ClientUser` | `IsPersonAccount = true` AND `Primary_Account__pc` = parent ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)) | N persons → **1** parent |
| `Account` (Orion child) | `Household` (and/or `ClientEntity` — TBD) | `IsPersonAccount = false` + **Client Entity** RT; `OASP_FSC__Category__c` = `Household` — observed Callaway | 1+ children per parent; N → N `FinancialAccount` |
| `FinServ__FinancialAccount__c` | `FinancialAccount` | Primary owner → Client Entity child `Account`; confirm `FinServ__Household__c` vs `Household_Organization__c` | 1 → N `Holding` |
| `FinServ__FinancialAccountRole__c` | `FinancialAccountRole` | `FinServ__RelatedContact__c` → Person Account Contact (often blank) | N roles per FA |

Orion orphan accounts: When Orion keys are not exchanged with SF, Orion creates duplicate child Accounts. Ingest should exclude orphans not linked to the CRM parent (flag TBD with Callaway). Mobile invite is **per Person Account** — advisors enable individuals, not Orion duplicates.

Account visibility: Household-wide account visibility this delivery ([ADR-026](/01-constitution/constitution/#adr-026--householding-and-account-privacy)). Per-person FAR filtering is out of scope until a superseding ADR.

Each Person Account has a paired `Contact` (`Account.PersonContactId`) — middleware uses the **Person Account** (`Account.Id`) as primary key via `ClientUser.sf_person_account_id`; ingest `PersonContactId` only when an SF integration requires the Contact Id.

Callaway to confirm: Person vs Orion child **record type** developer names; Client Entity vs Household RT mapping.

The person → parent link is **answered**: neither `ParentId` nor `AccountContactRelation` but `Account.Primary_Account__pc`, per Callaway's advisor-location plan (29 Jul 2026) and measured against the sandbox on 7 Sep 2026 — `ParentId` is null on every Person Account in the org ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)).

---

## Entity relationship overview

```mermaid
erDiagram
    ClientAccount ||--o{ ClientUser : has
    ClientAccount ||--o{ Household : has_orion_children
    ClientAccount ||--o{ TeamMember : served_by

    Household ||--|| HouseholdFeatureFlags : has
    Household ||--o{ FinancialAccount : owns
    Custodian ||--o{ FinancialAccount : custodies
    Household ||--o{ FinancialGoal : plans
    Household ||--o{ LinkedExternalAccount : links
    Household ||--o{ Document : stores
    Household ||--o{ Alert : generates
    Household ||--o| PlanningOverview : has

    ClientUser ||--o| ClientInvite : provisioned_via
    ClientUser ||--o{ ClientLink : activated_by
    ClientInvite ||--o| ClientLink : carries
    ClientUser }o--o| Household : active_household

    FinancialAccount ||--o{ Holding : contains
    FinancialAccount ||--o{ PerformanceDataPoint : tracks

    PlanningOverview ||--o{ AssetAllocationSlice : contains
    Household ||--o{ ExpenseLineItem : spends
    Household ||--o{ ExpenseCategorySummary : summarizes

    Document ||--o| DocumentSignatureEnvelope : may_require
    TeamMember ||--o{ MeetingType : offers

    InsightArticle }o--o{ ClientAccount : targeted_optional
```

---

## 0.1 Salesforce record types → middleware entities

**"Household" means two different things**, and mixing them up has cost real time. Salesforce and
Orion each use the word for a different record, and our entity names line up with the *opposite* one.

| Salesforce record type | What it is | Middleware entity |
|---|---|---|
| **Household** (parent `Account`) | the **family** — the client relationship with the firm | `ClientAccount` §1.1 |
| **Person Account** | the **individual** | `ClientUser` §1.2 |
| **Client Entity** (child `Account`, `OASP_FSC__Category__c = Household`) | an **Orion portfolio grouping**, synced by OASP | our `Household` §3.1 |

So Salesforce's *Household* is our `ClientAccount`, and our `Household` is Salesforce's *Client Entity*
— exactly inverted. The entity keeps its name for now; renaming it touches the domain type, the EF
configuration and a migration, and is a separate decision.

**They are not one-to-one.** Callaway, Workshop 5: *"there isn't a one-to-one relationship always with
a household in Salesforce and a household in Orion"* — several Orion groupings can hang off one
family, because Orion does not really model households and synthesises these Accounts.

What hangs off which:

- **Family** (parent) — feature flags (§2.3), the advisory team, the client relationship.
- **Orion grouping** (child) — portfolio balances, performance, OASP rollups.
- **Person** — identity, profile, login.

Resolving between them, per Callaway's advisor-location plan: Person Account → `Primary_Account__pc`
→ the family; Client Entity → `ParentId` → the family.

---

## 1. Identity & access

### 1.1 `ClientAccount`

CRM **parent** Account — client wrapper in Salesforce. **Person Accounts** reach it through `Account.Primary_Account__pc`; **Orion household** child Accounts through `Account.ParentId`. Two different fields for two different record types — not one hop with two names ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware | Internal API identifier |
| `sf_account_id` | string(18) | UK | `Account.Id` | Parent Account Id |
| `name` | string(255) |  | `Account.Name` | Client / family display name |
| `primary_advisor_sf_user_id` | string(18) | FK | `Account.OwnerId` | Lead advisor User Id |
| `service_team_sf_ids` | string[] |  | `AccountTeamMember.UserId` | Related advisor/staff User Ids; query where `AccountTeamMember.AccountId` = parent `Account.Id` |
| `relationship_start_date` | date |  | `Account.FinServ__RelationshipStartDate__c` | FSC Account field `FinServ__RelationshipStartDate__c` — date client started with the firm |
| `timezone` | string(64) | Yes | `Account.TimeZone__c` | Callaway custom field on Account (not standard SF or FSC); IANA timezone for display |
| `data_as_of` | datetime |  | Middleware (computed) | Latest snapshot timestamp across synced children |
| `orion_household_ids` | string(18)[] |  | `person-details.orionHouseholdIds` | The household's Orion households — OnePoint's **client entities**, usually one to three, sometimes a dozen. Each is the **bare** Orion household id (e.g. `10824`, not `Household-1165-10824`), the key the scheduled Orion pull ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) asks Orion about. Empty = no Orion household; the Salesforce portfolio half still runs. Digits only, ≤ 18 — any other element is dropped and logged, the rest kept, and the household is marked as having one (`orion_household_ids_incomplete`, below); a repeated id counts once. **Not unique across households:** an id two `ClientAccount`s carry is withheld from both and logged, because projecting it would show one family another's money. Replaced whole on every identity sync in which Salesforce sends it: an explicit `null` or `[]` empties it. Only a list says anything: `[]` is "no Orion household", which is what Salesforce sends for one (sandbox, 2026-12-03). When `person-details` does not carry the field at all, carries `null` (what Apex writes for a property nobody set), or carries something else that is not a list, the stored list is **kept** and the gap logged — a field Salesforce has not deployed yet must not unlink every household; if it still sends the single `orionHouseholdId` instead, that id becomes the list (blank or null there meaning none, as it always did). Stored as a list on the household row: a PostgreSQL `text[]` column with a GIN index, so the shared-id check is one indexed overlap query (`&&`). **PostgreSQL only** — MySQL and SQL Server have no array type; on either, this becomes a child table (household, id) with an index on the id. Replaces `orion_household_id` (one id, 2026-10-27 to 2026-12-02); that column stays, unread, for one release so a revision still running the old code keeps working while the new one deploys, and is dropped in the next |
| `orion_household_ids_incomplete` | boolean | Yes | Middleware (identity sync) | True when the last `person-details.orionHouseholdIds` carried an element that is not a bare Orion id and was dropped. Some of the household's money is then behind an id that cannot be asked about, so its Orion return and value chart are `unavailable` ([E07 Several Orion households](/05-specs/07-portfolio/02-specify/#several-orion-households-client-entities)). Rewritten on every identity sync |
| `created_at` | datetime | Yes | `Account.CreatedDate` |  |
| `updated_at` | datetime | Yes | `Account.LastModifiedDate` |  |

Ingest filter: `Account.IsPersonAccount = false` AND `Account.ParentId` IS NULL AND parent record type — TBD.

FSC Account fields: `FinServ__RelationshipStartDate__c` and other FinServ fields on parent Account must be confirmed on Callaway's parent record type. See [FinServ Account custom fields](https://developer.salesforce.com/docs/atlas.en-us.financial_services_cloud_object_reference.meta/financial_services_cloud_object_reference/fsc_api_objects_account_custom_fields.htm).

---

### 1.2 `ClientUser`

Individual client — a Salesforce **Person Account** (`Account` where `IsPersonAccount = true`). May or may not have mobile login (`idp_subject` null until invited). Belongs to exactly **one** parent `ClientAccount` via `Account.Primary_Account__pc`, delivered as `householdId` on `person-details` ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)). When authenticated, scoped to parent `ClientAccount` and may access **one or all** child `Household` rows under that parent (see §14 #4).

Includes **My Profile** fields for this delivery (personal info, address, suitability, proposal-based edit under staff review — [E02](/05-specs/02-users/02-specify/) **C-05**–**C-07**, **A-09**). Full auto-commit profile/suitability edit remains Won't ([ADR-022](/01-constitution/constitution/#adr-022--phase-1-explicit-exclusions)). `GET /profile` returns a `ClientUser` payload with a nested `suitability` object (Must subset below).

Name and contact fields live on the **`Account`** object ([Person Account fields](https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/sforce_api_objects_account.htm)). Salesforce also creates a paired `Contact` (`Account.PersonContactId`) — middleware does **not** use `Contact` as the primary identity.

Financial Services Cloud (managed package): Contact-level FinServ fields are read on Person Account via the `FinServ__` namespace and `__pc` suffix — e.g. `Contact.FinServ__Occupation__c` → `Account.FinServ__Occupation__pc`. See [FinServ Contact Custom Fields](https://developer.salesforce.com/docs/atlas.en-us.financial_services_cloud_object_reference.meta/financial_services_cloud_object_reference/fsc_api_objects_contact_custom_fields.htm).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `sf_person_account_id` | string(18) | UK | `Account.Id` | Person Account Id; `IsPersonAccount = true` |
| `sf_person_contact_id` | string(18) | UK | `Account.PersonContactId` | Paired Contact Id — read-only; for SF integrations only |
| `client_account_id` | uuid | FK | `Account.Primary_Account__pc` | Middleware FK → `ClientAccount.id`. **Not** `Account.ParentId`, and **not** the `clientAccountId` of `person-details` — that field is the Client Entity and is null in this org |
| `active_household_id` | uuid | FK | Middleware | Selected child `Household` when N > 1; null = use `is_primary` or aggregate — **TBD** |
| `household_ids` | uuid[] |  | Middleware (computed) | All child households synced for parent |
| `first_name` | string(40) | Yes | `Account.FirstName` | Max 40 chars in SF; greeting unless `preferred_name` set |
| `middle_name` | string(40) |  | `Account.MiddleName` | Max 40 chars in SF |
| `email` | string(255) | UK | `Account.PersonEmail` | Login match candidate; must match `IdP OIDC email` claim when authenticated |
| `phone` | string(40) |  | `Account.PersonHomePhone` | Click-to-call display |
| `mobile_phone` | string(40) |  | `Account.PersonMobilePhone` |  |
| `occupation` | string(80) |  | `Account.FinServ__Occupation__pc` | FSC Contact field `FinServ__Occupation__c` |
| `employer` | string(255) |  | `Account.FinServ__CurrentEmployer__pc` | FSC Contact field `FinServ__CurrentEmployer__c` |
| `mailing_street` | string(255) |  | `Account.PersonMailingStreet` |  |
| `mailing_city` | string(40) |  | `Account.PersonMailingCity` | Max 40 chars in SF |
| `mailing_state` | string(20) |  | `Account.PersonMailingState` | Max 20 chars in SF |
| `mailing_postal_code` | string(20) |  | `Account.PersonMailingPostalCode` |  |
| `mailing_country` | string(40) |  | `Account.PersonMailingCountry` | Max 40 chars in SF |
| `risk_tolerance` | enum |  | `Account.FinServ__RiskTolerance__c` | FSC Account field `FinServ__RiskTolerance__c`; documented values include `Aggressive`, `Conservative`, `Moderate`, `None` |
| `time_horizon` | enum |  | `Account.FinServ__TimeHorizon__c` | FSC Account field `FinServ__TimeHorizon__c`; documented values include `Long Term`, `Medium Term`, `Short Term` |
| `investment_objective` | enum |  | `Account.FinServ__InvestmentObjectives__c` | FSC Account field `FinServ__InvestmentObjectives__c` (multipicklist); middleware may collapse to one display value |
| `investment_experience` | enum |  | `Account.FinServ__InvestmentExperience__c` | FSC Account field `FinServ__InvestmentExperience__c` |
| `liquidity_needs` | enum |  | `(TBD)` — Callaway field audit | Required on Must Personal Information suitability (**C-06**); omit from API until SF field confirmed — do not invent |
| `annual_income` | decimal(19,4) |  | `Account.FinServ__AnnualIncome__pc` | FSC Contact field `FinServ__AnnualIncome__c` |
| `income_range` | enum |  | `Middleware (computed)` | Mobile band label; derive from `annual_income` unless Callaway confirms a custom picklist |
| `net_worth` | decimal(19,4) |  | `Account.FinServ__NetWorth__c` | FSC Account field `FinServ__NetWorth__c` — suitability display only; not Planning NW ([ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation)) |
| `net_worth_range` | enum |  | `Middleware (computed)` | Mobile band label; derive from `net_worth` unless Callaway confirms a custom picklist |
| `last_reviewed_at` | date |  | `Account.FinServ__LastReview__c` | FSC Account field — **read/optional** on profile; not required by **C-06** Must table |
| `next_review_at` | date |  | `Account.FinServ__NextReview__c` | FSC Account field — **read/optional** on profile; not required by **C-06** Must table |
| `relationship_role` | enum | Yes | `(TBD)` | `primary_client`, `spouse`, `partner`, `trustee`, `beneficiary`, `other` — no standard SF field; pending Callaway field audit |
| `idp_subject` | string(128) | UK | `IdP OIDC sub` | OIDC subject (`sub`); null when person has no mobile login; SF write-back `Account.Okta_User_Id__c` (§13.3) |
| `role` | enum |  | `IdP OIDC role` | `client`, `administrator`; null when not authenticated |
| `status` | enum |  | `IdP User.status` \| `SF Account.Mobile_Status__c` | `not_invited`, `invited`, `active`, `disabled`, `removed`; null when not authenticated |
| `last_synced_at` | datetime |  | Middleware | Stamped **only when a CRM projection completes** — never at invite time ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)). Null from invitation until the first S-01 pass finishes. **C-19** readiness is derived from it, so a timestamp that is *set* rather than *earned* reports a client ready with no household and an empty account name — the empty Home C-19 exists to prevent. S-01 claims rows oldest-first with nulls first, which puts a just-invited client at the head of the queue |
| `last_login_at` | datetime |  | Middleware | Updated on each successful interactive login |
| `emoney_client_id` | uuid |  | eMoney Planning API, client search by `email` | **Proposed ([ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components)).** The client's eMoney id, which the linking token is bound to. Set on the first `link-session` that finds **exactly one** non-deleted eMoney client with this exact email (case-insensitive), and only **after that client is enrolled in OnePoint's aggregation application**, so a stored id always means an enrolled user. Null when none has been found, and never guessed among several. Cleared when `email` changes, so the next `link-session` searches again. When eMoney refuses a token for it, one search decides: a different id replaces it, none or several clears it, and the same id is kept with `emoney_link_refused_at` set. Not returned by any client API except inside `LinkSession.userId` |
| `emoney_client_id_resolved_at` | datetime |  | Middleware | When `emoney_client_id` was found. For support only |
| `emoney_link_refused_at` | datetime |  | Middleware | **Proposed ([ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components), amended 2026-11-24).** When eMoney last refused a token for `emoney_client_id` and a fresh search found the same id. For 15 minutes after it, `link-session` answers 403 `link_unavailable` without calling eMoney. Null otherwise. Cleared by an issued token, by a different id being stored, and when `email` changes. Also tells support why a client cannot link |
| `sf_last_login_at` | datetime |  | `Account.Last_Mobile_Login__c` | **Write-back** to Person Account for advisor visibility ([A-08](/05-specs/02-users/02-specify/)) |
| `mfa_enrolled` | boolean |  | `IdP User.mfaEnrolled` | Read-only from IdP; MFA not enforced this delivery ([ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile)) |
| `biometric_enabled` | boolean |  | Mobile (device keychain) | Device-local preference |
| `is_mobile_user` | boolean | Yes | Middleware (computed) | `true` when `idp_subject` is set |
| `preferred_name` | string(80) |  | `Account.FinServ__PreferredName__pc` | FSC Contact field `FinServ__PreferredName__c` |
| `avatar_initial` | string(1) |  | Middleware (computed) | First letter of `Account.FirstName`. One letter, not two — the surname is not held ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)) and must not be recovered by splitting another field |
| `client_since` | date |  | `Account.CreatedDate` (date part) | **Client since** on My Profile hub (**C-05** / **C-06**); not parent `relationship_start_date` |
| `terms_accepted_at` | datetime |  | `Account.Mobile_Terms_Accepted_At__c` | **Write-back** after legal accept ([C-24](/05-specs/02-users/02-specify/)) |
| `terms_accepted_version` | string(64) |  | `Account.Mobile_Terms_Accepted_Version__c` | Version id from middleware config |
| `privacy_accepted_at` | datetime |  | `Account.Mobile_Privacy_Accepted_At__c` | **Write-back** after legal accept |
| `privacy_accepted_version` | string(64) |  | `Account.Mobile_Privacy_Accepted_Version__c` | Version id from middleware config |
| `edit_status` | enum |  | `SF Mobile_Profile_Proposal__c.Status` | Derived from latest proposal: `view`, `pending_review`, cleared after decision |
| `attention_banner_text` | string(512) |  | Middleware / alerts | Profile proposal decision / missing-field cue copy |
| `attention_required` | boolean |  | Middleware (computed) | True when missing required fields or unread proposal decision |
| `pending_review_since` | datetime |  | `SF Mobile_Profile_Proposal__c.Submitted_At__c` | When a `pending` proposal exists |
| `profile_updated_at` | datetime |  | `Account.LastModifiedDate` | Last Person Account profile change |
| `created_at` | datetime | Yes | `Account.CreatedDate` |  |
| `updated_at` | datetime | Yes | `Account.LastModifiedDate` |  |
| `insights_seen_at` | datetime |  | Middleware | *Added 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)).* The client's Insights mark: the newest article they have seen. Threshold and dismiss state of `insight_published` ([computation.md §2.2](/05-specs/10-alerts/05-contracts/computation/)). Null = never looked; the threshold is then `activated_at` |
| `documents_seen_at` | datetime |  | Middleware | *Added 2026-09-15.* The same for `document_uploaded`. *Since 2026-10-27* no longer written; kept as the floor under §5.3 |

Ingest filter: `Account.IsPersonAccount = true` AND `Account.Primary_Account__pc = :parentAccountId`.

`Account.Name`: Do not write from middleware — ingest only.

FSC field access on Person Account: Contact-origin FinServ fields use `__pc` on `Account` (e.g. `FinServ__Occupation__pc`). Account-origin FinServ fields use `__c` on `Account` (e.g. `FinServ__RiskTolerance__c`). See [FinServ Contact custom fields](https://developer.salesforce.com/docs/atlas.en-us.financial_services_cloud_object_reference.meta/financial_services_cloud_object_reference/fsc_api_objects_contact_custom_fields.htm) and [FinServ Account custom fields](https://developer.salesforce.com/docs/atlas.en-us.financial_services_cloud_object_reference.meta/financial_services_cloud_object_reference/fsc_api_objects_account_custom_fields.htm).

Do not expose via mobile API: `Account.FinServ__TaxId__pc` (full SSN/TIN; FSC Contact field `FinServ__TaxId__c`).

**`GET /profile` suitability nested object** (this delivery — **C-06** Must): `risk_tolerance`, `time_horizon`, `investment_objective`, `liquidity_needs` (omit until SF field confirmed), `income_range`, `net_worth_range`. Optional extras when present: `investment_experience`, `last_reviewed_at`, `next_review_at` — all sourced from attributes above; not a separate table.

Not suitability: `PartyProfileRisk` (standard FSC) is KYC/AML risk category (`High` / `Medium` / `Low`), not investment risk tolerance.

---

### 1.3 `ClientInvite`

Provisioning record when advisor clicks **Invite to client portal** in Salesforce (Workshop 4). SF triggers middleware; middleware **provisions the IdP user and mints the invitation link** (implementation: Auth0 — §13.3), and answers synchronously with the link ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)). **Middleware sends no mail** — Salesforce merges the link into its own template and dispatches ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)).

#### Provisioning steps (`POST /api/v1/invites`)

Creating an identity needs only an email address and a first name, and both arrive in the request body. The CRM graph is **not** read here — see the projection below.

**The row may already exist.** An advisor can preview a household before inviting anyone
([ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite)),
which creates the `ClientUser` and projects the graph without an Auth0 identity and without mail. Such a
row carries **no `idp_subject`**, **`last_synced_at` null**, and `mobile_status` **`not_invited`** — the
existing value, not a new one. Access gates on *active*, so it resolves for nobody at `/me`. The invite then fills in what is missing rather than creating a second record, and the
projection that follows it is what finally stamps `last_synced_at`.

| Step | SF read | Middleware write |
|:---:|---|---|
| 1 | — (person supplied in the request body) | `ClientInvite` row, status `pending`, with actor, idempotency key and correlation id |
| 2 | — | `client_links` row (§1.5): purpose `invite`, token **hash**, linked to the invite |
| 3 | — | IdP provision; capture `idp_subject` |
| 4 | — | `ClientUser` (idp_subject, email, display name, status `invited`, **`last_synced_at` null**) + an **empty** `ClientAccount` wrapper |
| 5 | — | `ClientInvite` → `sent`; respond `200` with `id`, `sfPersonAccountId`, `status`, `idpSubject`, `appLink` |
| 6 | — | Queue the projection below, off the response path |

The invite row commits **before** the IdP call, so a provider timeout leaves a record to reconcile rather than nothing. The empty `ClientAccount` is not incidental: the projection returns immediately when it is absent, so without it the graph could never be filled later.

#### Projection steps (S-01, after the invite — [ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite))

These were steps 1–5 of the invite call. They fill the household nobody looks at until the client has set a password and opened the app, and they are the reason the invite path no longer needs middleware's Salesforce **read** credentials — those become a dependency of the client reaching Home, not of the invitation being sent.

| Step | SF read | Middleware write |
|:---:|---|---|
| 1 | Person `Account` by `personAccountId` (`IsPersonAccount = true`) | `ClientUser` |
| 2 | Parent `Account` via `ClientUser.Account.Primary_Account__pc` — read from `person-details.householdId`, not queried | `ClientAccount` |
| 3 | Sibling child `Account` records where `ParentId` = parent, `IsPersonAccount = false` (Orion household RT) | `Household[]` (0..N) |
| 4 | Per child: `FinServ__FinancialAccount__c`, holdings, performance, planning, flags | `FinancialAccount[]`, `Holding[]`, etc. |
| 5 | `/mobile/v1/team` for the parent — Callaway resolves the Related Division and its Public Group; `AccountTeamMember` is **not** the source ([E05 contract](/05-specs/05-my-team/05-contracts/salesforce/)) | `TeamMember[]` on `ClientAccount` |
| 6 | — | Resolve the active household and stamp `ClientUser.last_synced_at` |

A pass is queued immediately after the invite response; the scheduled worker (every five minutes, oldest-synced first, nulls first) remains the safety net rather than the primary mechanism. Re-sync also on schedule (`SFSyncBatch`) and on login refresh.

The household's domain data follows that first projection rather than waiting for its own schedule ([C-19](/05-specs/02-users/02-specify/#c-19--wait-while-account-provisioning-completes)). When a projection first gives the `ClientAccount` a Salesforce account or an Orion household, and again on the client's first sign-in (**C-01**), the household is marked **due** for its portfolio, planning and team pulls. The mark lives on `ClientAccount` — one mark for the household, covering portfolio, planning and team, with the reason (`invite` or `first-sign-in`) and when it was asked for — so it survives a restart and a due household is claimed once across instances; the claim clears it. A failed pull is not retried by this path; the scheduled pass covers it. Due households are claimed within about a minute, earliest first; the scheduled passes (15 minutes on deployed hosts) remain the safety net.

Stated rather than hidden: while a client waits for the projection, Salesforce shows `accepted` / `active`, so an advisor cannot see that it is outstanding. Failures surface to support through the **SP-01** sync-job record. Advisor-side visibility would be a second write-back field and a separate decision.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `sf_person_account_id` | string(18) | FK | `SF Account.Id` (Person Account) | Invited person |
| `client_account_id` | uuid | FK | `SF Account.Primary_Account__pc` → `ClientAccount.sf_account_id` | Parent account synced |
| `household_ids` | uuid[] |  | Middleware (computed) | Child households known to the invitation. **Empty at invite time** under [ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite) — populated by the first projection, not by the call |
| `invited_by_sf_user_id` | string(18) | Yes | `SF User.Id` (advisor) | Who clicked invite; write-back `Mobile_Invited_By__c` |
| `last_resent_by_sf_user_id` | string(18) |  | `SF User.Id` | Who last resent; write-back `Mobile_Invite_Last_Resent_By__c` |
| `idp_subject` | string(128) | UK | `IdP User.id` (after create) | OIDC `sub` assigned by IdP |
| `email` | string(255) | Yes | `SF Account.PersonEmail` (via the request `personEmail`) | The IdP username. Supplied in the request body rather than read from Salesforce; S-01 re-reads it on every pass, so drift self-corrects within the sync window |
| `status` | enum | Yes | Middleware | `pending`, `syncing`, `sent`, `accepted`, `failed`, `cancelled` — SF picklist `Mobile_Invite_Status__c` also includes `not_invited` (no `ClientInvite` row until invite). **`syncing` is no longer produced on the invite path** ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)): the call completes provisioning, so a success answers `sent` and no one observes an intermediate state. Retained in the enum and the picklist for records that already carry it |
| `sync_completed_at` | datetime |  | Middleware | SF tree materialized. Set by the projection, not by the invite call; `ClientUser.last_synced_at` is the value **C-19** readiness reads |
| `idp_invite_ref` | string(128) |  | Middleware | `idp_subject` + invite-sent timestamp. No provider invitation is created at invite time ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)), so there is no provider reference to record — the invitation the client holds is the `client_links` token (§1.5) |
| `sent_at` | datetime |  | Middleware |  |
| `last_resent_at` | datetime |  | Middleware | Write-back `Mobile_Invite_Last_Resent__c` |
| `accepted_at` | datetime |  | Middleware | First successful login |
| `error_message` | string(512) |  | Middleware | On `failed` |
| `created_at` | datetime | Yes | Middleware |  |

Write-back to Person Account: `Mobile_Invite_Status__c`, `Mobile_Status__c`, `Okta_User_Id__c` (`idp_subject`), `Mobile_Invited_By__c`, `Mobile_Invite_Last_Resent__c`, `Mobile_Invite_Last_Resent_By__c` — see [02-specify.md](/05-specs/02-users/02-specify/) contracts appendix.

Note: IdP user profile lives in middleware/IdP — `Okta_User_Id__c` on Person `Account` is the standard write-back of `idp_subject`. **The field name is historical.** It is a deployed Salesforce field at Callaway and keeps its name under [ADR-055](/01-constitution/constitution/#adr-055--auth0-is-the-client-identity-provider); read it as *the IdP subject*, which is now an Auth0 `user_id`.

---

### 1.3a `Mobile_Profile_Proposal__c` (Salesforce) / middleware proposal mirror

Client-submitted profile field proposals pending staff review ([A-09 / C-07](/05-specs/02-users/02-specify/)).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid / SF Id | PK | Middleware / SF |  |
| `sf_person_account_id` | string(18) | FK | `SF Mobile_Profile_Proposal__c.Person_Account__c` |  |
| `status` | enum | Yes | SF | `pending`, `approved`, `rejected`, `superseded` |
| `field_diffs` | json | Yes | SF `Field_Diffs__c` | Proposed field → value map |
| `submitted_at` | datetime | Yes | SF `Submitted_At__c` |  |
| `submitted_by_client_user_id` | uuid | Yes | SF `Submitted_By_Client__c` |  |
| `reviewed_by_sf_user_id` | string(18) |  | SF `Reviewed_By__c` |  |
| `reviewed_at` | datetime |  | SF `Reviewed_At__c` |  |
| `review_note` | string(512) |  | SF `Review_Note__c` |  |

---

### 1.4 `AdminImpersonationSession`

Audit trail when administrator uses login-as-client on native app (Workshop 3).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `admin_idp_subject` | string(128) | Yes | `IdP OIDC sub` (admin) |  |
| `admin_sf_user_id` | string(18) |  | `SF User.Id` (admin lookup) |  |
| `impersonated_client_account_id` | uuid | FK | — |  |
| `impersonated_household_id` | uuid | FK | — | Optional — specific child household |
| `impersonated_client_user_id` | uuid | FK | — |  |
| `started_at` | datetime | Yes | Middleware |  |
| `ended_at` | datetime |  | Middleware |  |
| `reason` | string(255) |  | Middleware | Support ticket ref |

---

### 1.5 `ClientLink` (`client_links`)

The opaque token behind an invitation or a password-reset link ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). It is **not** a provider set-password ticket and bears no cryptographic relationship to one: it names an invitation or a reset request, and is exchanged for a freshly minted provider link at the moment the client clicks (`POST /api/v1/links/redeem`).

**One mechanism, both purposes.** A second mechanism for reset would duplicate the revocation rules, the rate limits and the redemption route, and the two would drift. `purpose` is what stops a reset token being redeemed as an invitation.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware | The only value that may be logged. Enough to trace a redemption |
| `client_user_id` | uuid | FK | Middleware → `ClientUser.id` | Whose account the token activates |
| `purpose` | enum | Yes | Middleware | `invite`, `reset` |
| `invite_id` | uuid | FK | Middleware → `ClientInvite.id` | The invitation this token belongs to. **Null when `purpose = reset`** |
| `token_hash` | string(64) | UK | Middleware | Base64 of the SHA-256 of the token. A slow KDF would buy nothing: the token is 256 bits of CSPRNG output, so there is no guessable pre-image to protect — the hash exists so that a database read does not yield usable tokens |
| `created_at` | datetime | Yes | Middleware | Minting time. There is **no expiry column**, deliberately — **A-01** has said invitations do not expire since the 17 July lock |
| `redeemed_at` | datetime |  | Middleware | When the token was **first** exchanged for a provider link. Starts the idempotency window; does not end the token's life. A later redemption inside the window must not move it, or a client refreshing the page extends their own window indefinitely |
| `spent_at` | datetime |  | Middleware | When the client actually completed the password set. **This** is what spends the token |
| `revoked_at` | datetime |  | Middleware | Set by resend (**A-02**), cancel (**A-10**) and remove access (**A-07**) |

Redeemable when `revoked_at` and `spent_at` are both null, and either `redeemed_at` is null or the redemption window (15 minutes) has not elapsed.

Three properties are load-bearing and easy to get wrong:

- **The plaintext is held nowhere.** It is returned exactly once — in the response Salesforce merges — and is not reproducible afterwards from anything middleware holds. A lost link is replaced by a resend, never recovered.
- **Redemption does not spend the token; setting the password does.** Corporate mail scanners fetch URLs before a person sees them, and a token spent by a scanner kills the invitation in transit — the client is told their invitation is invalid before they have touched it.
- **Revocation lives here, not in the identity provider.** That is what makes C-01's *"a cancelled or removed token cannot complete sign-up"* enforceable without depending on the provider having deleted anything. Minting a new token for the same client and purpose revokes the previous one in the same operation, so only the newest message can activate the account.

Classification: **Activation secrets** in the table at the top of this file. Never logged, never written to Salesforce field history, never returned on any other response.

---

## 2. Configuration

> Terminology (Workshop 4): Feature flags = platform/code-level (provider swaps, rollout control, new features ship disabled). Configurable options = per-client visibility stored in Salesforce — what Callaway's LWC manages. `HouseholdFeatureFlags` and related objects implement configurable options; middleware merges with `FirmFeaturePolicy` and `AdvisorBookFeatureDefaults` per [03-configuration/05-contracts/resolution.md](/05-specs/03-configuration/05-contracts/resolution/).

### 2.1 `FirmFeaturePolicy`

Firm-wide mandatory features — advisors cannot disable. List TBD (OnePoint firm stakeholders).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | `SF Firm_Feature_Policy__c.Id` |  |
| `feature_key` | string(64) | UK | `SF Firm_Feature_Policy__c.Feature_Key__c` | CFG-04 snake_case keys — e.g. `portfolio_ytd_realized_gl` |
| `is_mandatory` | boolean | Yes | `SF Firm_Feature_Policy__c.Is_Mandatory__c` | If true, always ON for all clients |
| `updated_by_sf_user_id` | string(18) |  | `SF Firm_Feature_Policy__c.LastModifiedById` | Admin only |
| `updated_at` | datetime | Yes | `SF Firm_Feature_Policy__c.LastModifiedDate` |  |

---

### 2.2 `AdvisorBookFeatureDefaults`

Default feature template for all clients under a primary advisor. Applies on book transfer to new advisor.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `primary_advisor_sf_user_id` | string(18) | PK | `SF Advisor_Book_Feature_Defaults__c.Advisor_User__c` | Advisor User Id |
| `feature_key` | string(64) | PK | `SF Advisor_Book_Feature_Defaults__c.Feature_Key__c` |  |
| `enabled` | boolean | Yes | `SF Advisor_Book_Feature_Defaults__c.Enabled__c` | Default for new clients |
| `set_by_role` | enum | Yes | `SF Advisor_Book_Feature_Defaults__c.Set_By_Role__c` | `administrator` only for book-level |
| `updated_at` | datetime | Yes | `SF Advisor_Book_Feature_Defaults__c.LastModifiedDate` |  |

---

### 2.3 `HouseholdFeatureFlags`

Per-household overrides — advisor toggles individual clients; admin can also set. Middleware returns **effective** flags after merging §2.1–2.3.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `household_id` | uuid | PK, FK | `SF Mobile_Feature_Flags__c.Account__c` → the **Household record-type Account (parent)**, i.e. `ClientAccount.sf_account_id` — see §0.1 | **One set per family**, not per Orion household and not per person. The column name is historical; it is the parent that is keyed |
| `portfolio_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Portfolio_Enabled__c` | Master portfolio tab |
| `portfolio_provider` | enum | Yes | `SF Mobile_Feature_Flags__c.Portfolio_Provider__c` | `orion`, `investnet`, `none` |
| `portfolio_ytd_realized_gl` | boolean | Yes | `SF Mobile_Feature_Flags__c.Portfolio_YTD_Realized_GL__c` | Subject to firm mandatory list |
| `portfolio_performance_chart` | boolean | Yes | SF `Mobile_Feature_Flags__c` (TBD — proposed `Portfolio_Performance_Chart__c`) | **P-11** two-bar performance chart. **Defaults `true`** — absence resolves the key on, not off (client email 2026-09-02) |
| `planning_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Enabled__c` |  |
| `planning_overview` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Overview__c` |  |
| `planning_expenses` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Expenses__c` |  |
| `planning_goals` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Goals__c` |  |
| `planning_linked_accounts` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Linked_Accounts__c` |  |
| `planning_monte_carlo` | boolean | Yes | `SF Mobile_Feature_Flags__c.Planning_Monte_Carlo__c` |  |
| `documents_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Documents_Enabled__c` |  |
| `documents_upload` | boolean | Yes | `SF Mobile_Feature_Flags__c.Documents_Upload__c` |  |
| `documents_docusign` | boolean | Yes | `SF Mobile_Feature_Flags__c.Documents_DocuSign__c` | Remains **false** until in-app signing ships (**DOC-08** Won't) |
| `insights_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Insights_Enabled__c` |  |
| `team_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Team_Enabled__c` |  |
| `team_scheduling` | boolean | Yes | `SF Mobile_Feature_Flags__c.Team_Scheduling__c` |  |
| `profile_enabled` | boolean | Yes | `SF Mobile_Feature_Flags__c.Profile_Enabled__c` | My Profile hub / Personal Information; full auto-commit profile edit remains Won't ([ADR-022](/01-constitution/constitution/#adr-022--phase-1-explicit-exclusions)) |
| `updated_by_sf_user_id` | string(18) |  | `SF Mobile_Feature_Flags__c.LastModifiedById` | Advisor or admin who last changed |
| `updated_by_role` | enum |  | `SF Mobile_Feature_Flags__c.Updated_By_Role__c (TBD)` | `advisor`, `administrator` |
| `updated_at` | datetime | Yes | `SF Mobile_Feature_Flags__c.LastModifiedDate` |  |

---

## 3. Portfolio (Salesforce sync)

> Data source: All portfolio entities ingested from Salesforce (Orion managed package objects and/or custom fields). If holdings/performance are missing in SF, flag as field gap — not middleware Orion integration. See §13.2 for Orion reference hierarchy used in gap analysis.

### 3.1 `Household`

Child Salesforce `Account` — one row per Orion Household synced via OASP Data Sync for FSC. Observed Callaway org: record type Client Entity, `OASP_FSC__Category__c` = `Household`, `FinServ__SourceSystemId__c` = `Household-{firmId}-{householdId}`. Portfolio, planning, and per-household feature flags scope here. Balances and performance come from OASP fields on this Account (not a separate summary object).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware | Internal API identifier |
| `client_account_id` | uuid | FK | `Account.ParentId` | Middleware FK → `ClientAccount.id` |
| `sf_account_id` | string(18) | UK | `Account.Id` | Child Account Id |
| `sf_parent_account_id` | string(18) | FK | `Account.ParentId` | Denormalized parent Id |
| `name` | string(255) |  | `Account.Name` | Household display name (Orion full name) |
| `source_system_id` | string(100) | UK | `Account.FinServ__SourceSystemId__c` | OASP external Id; observed e.g. `Household-1165-18235` |
| `owner_sf_user_id` | string(18) | FK | `Account.OwnerId` | Account owner (SF User) |
| `orion_status` | string(32) |  | `Account.Orion_Status__c` | Callaway custom picklist e.g. `Linked` |
| `is_active` | boolean |  | `Account.OASP_FSC__Active__c` | OASP `Active` → SF checkbox |
| `is_orion_synced` | boolean | Yes | Middleware (computed) | `true` when `orion_status` = `Linked` (observed value) |
| `is_primary` | boolean |  | Middleware (computed) \| custom field (TBD) | Default household when N > 1 — **TBD with client** |
| `managed_household_value` | decimal(19,4) |  | `Account.OASP_FSC__Managed_Household_Value__c` | OASP rollup (SUM managed financial accounts) |
| `household_balance` | decimal(19,4) | Yes | `Account.OASP_FSC__Household_Balance__c` | Home / list header |
| `household_cash_balance` | decimal(19,4) |  | `Account.OASP_FSC__Household_Cash_Balance__c` | OASP `Household Cash Balance` |
| `unrealized_gain_loss` | decimal(19,4) |  | `Account.OASP_FSC__Unrealized_Gain_Loss__c` | Currency(16,2) on household Account |
| `realized_gain_loss_ytd` | decimal(19,4) |  | `Account.OASP_FSC__Realized_G_L_YTD__c` | Currency(16,2) on household Account |
| `realized_gain_loss_prior_year` | decimal(19,4) |  | `Account.OASP_FSC__Realized_Gain_Loss_Previous_Year__c` | Currency(16,2) on household Account |
| `performance_as_of` | datetime | Yes | `Account.OASP_FSC__Performance_as_of_Date__c` | Observed Callaway; performance snapshot timestamp |
| `performance_mtd` | decimal(8,4) |  | `Account.OASP_FSC__Performance_MTD__c` | Observed Callaway; Percent(7,2) in SF |
| `performance_qtd` | decimal(8,4) |  | `Account.OASP_FSC__Performance_QTD__c` | Observed Callaway; Percent(7,2) in SF |
| `performance_ytd` | decimal(8,4) |  | `Account.OASP_FSC__Performance_YTD__c` | Observed Callaway; Percent(7,2) in SF |
| `performance_1yr` | decimal(8,4) |  | `Account.OASP_FSC__Performance_1YR__c` | Observed Callaway; Percent(7,2) in SF |
| `performance_3yr` | decimal(8,4) |  | `Account.OASP_FSC__Performance_3YR__c` | Observed Callaway; Percent(7,2) in SF |
| `performance_5yr` | decimal(8,4) |  | `Account.OASP_FSC__Performance_5YR__c` | Observed Callaway; Percent(5,2) in SF |
| `performance_10yr` | decimal(8,4) |  | `Account.OASP_FSC__Performance_10YR__c` | Observed Callaway; Percent(5,2) in SF |
| `statement_delivery` | string(32) |  | `Account.OASP_FSC__Statement_Delivery__c` | OASP bi-directional CRM field; not mobile |
| `data_as_of` | datetime |  | Middleware (computed) | `performance_as_of` \| `SFSyncBatch.completed_at` — display fallback. A household with no `performance_as_of` is served dated by its sync time, not skipped ([E07 Source and As of](/05-specs/07-portfolio/02-specify/#source-and-as-of)) |
| `data_source` | string(64) |  | `portfolio.dataSource` | The household summary's `sourceLabel`, stored **as Salesforce sent it**, null when absent or blank. The configured default (`Orion`) is applied when serving, never stored. A summary written by the Orion sync alone stores `Orion` |
| `created_at` | datetime | Yes | `Account.CreatedDate` |  |
| `updated_at` | datetime | Yes | `Account.LastModifiedDate` |  |

**The Orion pull is not keyed here.** The Orion household ids the pull uses live on `ClientAccount.orion_household_ids` (§1.1), read from `person-details.orionHouseholdIds` — which spares middleware resolving each Client Entity's `Household-{firmId}-{householdId}` through Orion. One `ClientAccount` maps to **one or more** Orion households for the pull; each Client Entity is one of them.

Ingest filter: `Account.IsPersonAccount = false` AND `Account.ParentId = :parentAccountId` AND record type **Client Entity** AND `OASP_FSC__Category__c` = `Household` (observed Callaway). Confirm `ParentId` vs flat household model with Callaway.

Do not expose via mobile API: `Account.OASP_FSC__SSN__c` (encrypted tax Id).

Source provenance: Verified against Callaway `onepoint-bfg--test` sandbox Account export (external resource).

---

### 3.2 `Custodian`

Custodian reference data — synced from Orion **Data Sync for FSC** (`OASP_FSC__Custodian__c`). Org-wide lookup table; middleware resolves `FinancialAccount.custodian_id` from the financial account’s `OASP_FSC__Custodian__c` lookup.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `sf_custodian_id` | string(18) | UK | `OASP_FSC__Custodian__c.Id` | SF record Id |
| `name` | string(255) | Yes | `OASP_FSC__Custodian__c.Name` | Display name (e.g. `Charles Schwab`, `Fidelity`) |
| `orion_external_id` | string(64) | UK | `OASP_FSC__Custodian__c.OASP_FSC__Orion_Id__c` | Text(80) External ID; also `OASP_FSC__Custodian_ID__c` (numeric Orion key) |
| `created_at` | datetime | Yes | `OASP_FSC__Custodian__c.CreatedDate` |  |
| `updated_at` | datetime | Yes | `OASP_FSC__Custodian__c.LastModifiedDate` |  |

Ingest: Full sync of all `OASP_FSC__Custodian__c` rows each `SFSyncBatch` (low cardinality). Join via `FinServ__FinancialAccount__c.OASP_FSC__Custodian__c` (or equivalent financial account object Callaway confirms).

---

### 3.3 `FinancialAccount`

Single managed investment account (brokerage, IRA, trust account, etc.). Sourced from `FinServ__FinancialAccount__c` (FSC + OASP fields). Verified against Callaway sandbox Financial Account export (external resource).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `FinServ__FinancialAccount__c.FinServ__Household__c` \| `FinServ__FinancialAccount__c.Household_Organization__c (TBD)` → `Household.sf_account_id` | Confirm which lookup is populated for Client Entity households |
| `sf_financial_account_id` | string(18) | UK | `FinServ__FinancialAccount__c.Id` | SF record Id |
| `orion_account_external_id` | string(64) | UK | `FinServ__FinancialAccount__c.FinServ__SourceSystemId__c` | External ID |
| `display_name` | string(255) | Yes | `FinServ__FinancialAccount__c.Name` | Client-facing label. *Amended 2026-12-08 (E07 OP-120):* shown as Orion's `modelName` when the linked Orion account has one (a UMA sleeve), otherwise this field |
| `account_number_masked` | string(32) |  | `FinServ__FinancialAccount__c.FinServ__FinancialAccountNumber__c` (masked) | **Three digits** — `***821` ([ADR-059](/01-constitution/constitution/#adr-059--account-numbers-are-masked-to-three-digits)). Middleware truncates whatever the source sends and never widens a mask it receives |
| `custodian_id` | uuid | FK | `FinServ__FinancialAccount__c.OASP_FSC__Custodian__c` → `Custodian.sf_custodian_id` | Lookup to §3.2 |
| `account_type` | enum | Yes | `FinServ__FinancialAccount__c.FinServ__FinancialAccountType__c` → §9.1 | See §9.1 |
| `registration_type` | string(64) |  | `FinServ__FinancialAccount__c.OASP_FSC__Registration__c` | Lookup → Registration; display via `Registration_Name__c` formula if needed. *Amended 2026-12-08 (E07 OP-120):* the registration tier served to the app is Orion's; a registration is named by its type (Orion's account type text, e.g. *Individual*), never by Orion's `registrationName`, which carries the client's name. A UMA's custodial account (Orion `sleeveType` *Custodial account*) is stored but never shown |
| `market_value` | decimal(19,4) | Yes | `FinServ__FinancialAccount__c.FinServ__Balance__c` | Current value |
| `currency` | string(3) | Yes | — | Middleware default `USD` |
| `ytd_return_pct` | decimal(8,4) |  | `FinServ__FinancialAccount__c.FinServ__PerformanceYTD__c` | FinServ naming on FA object (not `OASP_FSC__Performance_YTD__c`) |
| `ytd_gain_loss` | decimal(19,4) |  | `FinServ__FinancialAccount__c.OASP_FSC__Realized_GL_YTD__c` | FA G/L API names differ from household Account rollups |
| `is_managed` | boolean | Yes | `FinServ__FinancialAccount__c.FinServ__Managed__c` | OnePoint-managed vs held-away |
| `sort_order` | int |  | Middleware (computed) | Display sequence |
| `as_of` | datetime | Yes | `FinServ__FinancialAccount__c.FinServ__LastUpdated__c` \| `FinServ__FinancialAccount__c.OASP_FSC__Performance_as_of_Date__c` |  |
| `status` | enum | Yes | `FinServ__FinancialAccount__c.FinServ__Status__c` → enum map | `active`, `closed`, `pending` |
| `data_source` | string(64) | Yes | Middleware | The account's `sourceLabel`. `Orion` for every account the Orion sync writes; free text, displayed as given. Replaces the computed enum (`orion`, `emoney`, `orion_via_emoney`) on 2026-11-09: the label is the system the figures came from, not a de-duplication outcome. Orion still wins on duplicate account numbers ([ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers)); that rule no longer has a column of its own |
| `account_number` | string(64) |  | `FinServ__FinancialAccount__c.FinServ__FinancialAccountNumber__c` | Used for Orion/eMoney de-duplication (full number server-side only; mask for display) |
| `visible_to_client_user_ids` | uuid[] |  | Middleware (computed) | All persons on parent if household-wide; subset if per-person decision + FAR populated |

---

### 3.3.1 `FinancialAccountRole`

Links a Person Account to a Financial Account — FSC `FinServ__FinancialAccountRole__c`. Required for per-person account visibility if compliance mandates it. Today: `Related Contact` often blank in sandbox; Registration records do not link to Person Accounts (Orion artifact).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `sf_far_id` | string(18) | UK | `FinServ__FinancialAccountRole__c.Id` |  |
| `financial_account_id` | uuid | FK | `FinServ__FinancialAccountRole__c.FinServ__FinancialAccount__c` |  |
| `client_user_id` | uuid | FK | `FinServ__FinancialAccountRole__c.FinServ__RelatedContact__c` → `ClientUser.sf_person_contact_id` | Null when Related Contact blank |
| `role` | enum | Yes | `FinServ__FinancialAccountRole__c.FinServ__Role__c` | e.g. `primary_owner`, `joint_owner` |
| `is_active` | boolean | Yes | `FinServ__FinancialAccountRole__c.FinServ__Active__c` |  |

Discovery note: FSC license required in sandbox to view Relationships / FAR (Workshop 5).

### 3.4 `Holding`

Position within a financial account. Synced from Salesforce (Orion Data Sync for FSC / OASP) — [07-portfolio/05-contracts/salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) (**P-06**). Middleware reads `FinServ__FinancialHolding__c` (or OASP equivalent); field map TBD with Callaway / OnePoint.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `financial_account_id` | uuid | FK | `FinServ__FinancialHolding__c.FinServ__FinancialAccount__c (TBD confirm)` → `FinancialAccount.sf_financial_account_id` | FSC parent lookup — confirm Callaway API name with OnePoint/Callaway |
| `sf_holding_id` | string(18) | UK | `FinServ__FinancialHolding__c.Id (TBD)` | SF child object Id |
| `orion_holding_external_id` | string(64) | UK | `FinServ__FinancialHolding__c.Orion_Asset_Id__c (TBD)` | External key |
| `symbol` | string(32) |  | `FinServ__FinancialHolding__c.Symbol__c (TBD)` | Ticker or CUSIP display |
| `cusip` | string(9) |  | `FinServ__FinancialHolding__c.CUSIP__c (TBD)` |  |
| `name` | string(255) | Yes | `FinServ__FinancialHolding__c.Security_Name__c (TBD)` | Security name |
| `asset_category_code` | string(64) |  | `FinServ__FinancialHolding__c.Category_Code__c (TBD)` | Orion **category** taxonomy; aligns with §3.6 `dimension=category` |
| `asset_class_code` | string(64) |  | `FinServ__FinancialHolding__c.Class_Code__c (TBD)` | Orion **class** taxonomy; aligns with §3.6 `dimension=class` |
| `asset_class` | enum |  | `FinServ__FinancialHolding__c.Asset_Class__c (TBD)` → §9.2 | Legacy/coarse enum if present on SF object |
| `quantity` | decimal(19,6) |  | `FinServ__FinancialHolding__c.Quantity__c (TBD)` | Units |
| `market_value` | decimal(19,4) | Yes | `FinServ__FinancialHolding__c.Market_Value__c (TBD)` |  |
| `weight_pct` | decimal(8,4) |  | Middleware (computed) | Share of account value |
| `change_pct` | decimal(8,4) |  | `FinServ__FinancialHolding__c.Change_Pct__c (TBD)` | Display % change |
| `change_value` | decimal(19,4) |  | `FinServ__FinancialHolding__c.Change_Value__c (TBD)` |  |
| `price` | decimal(19,6) |  | `FinServ__FinancialHolding__c.Price__c (TBD)` | Unit price (Workshop 10) |
| `as_of` | datetime | Yes | `FinServ__FinancialHolding__c.As_Of__c (TBD)` |  |
| `is_alternative` | boolean |  | `FinServ__FinancialHolding__c.Is_Alternative__c (TBD)` | PE, hedge, private credit — informational; always shown with full fields |

---

### 3.5 `PerformanceDataPoint`

Performance points for the household and for each managed account — pulled from the **Orion API** by the scheduled worker, not Salesforce ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data), 2026-08-25). Feeds the mountain chart (series) and the **P-11** two-bar chart (period return). See [salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/) (**P-05**).

*Amended 2026-12-04.* The source of both periods is the deployment setting `Portfolio__PerformanceSource`: `Orion` (default) or `Salesforce`, the same one for `YTD` and `LAST_YEAR` and with no fallback between them. Under `Salesforce` there is no `LAST_YEAR` row, because Salesforce has no prior-calendar-year figure. On a Salesforce account row, `financial_account_id` is the Salesforce account that Orion's account is linked to through `orionAccountExternalId` ([07-portfolio P-05](/05-specs/07-portfolio/02-specify/#p-05--see-portfolio-and-account-performance)).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `financial_account_id` | uuid | FK | `SF <OrionPkgPerformance>.Financial_Account__c (TBD)` |  |
| `date` | date | Yes | `SF <OrionPkgPerformance>.Date__c (TBD)` | Point date |
| `market_value` | decimal(19,4) | Yes | `SF <OrionPkgPerformance>.Market_Value__c (TBD)` |  |
| `return_pct` | decimal(8,4) |  | `SF <OrionPkgPerformance>.Return_Pct__c (TBD)` | Cumulative or period TWR |
| `timeframe` | enum | Yes | Middleware (request param) | `YTD`, `LAST_YEAR` (Prior Full Year) — **and no others**. The 1M / 3M / 6M / 1Y / 3Y set was withdrawn by the client email of 2026-09-02: *“for only the following time periods: Year to Date (YTD), Last Year (Prior Full Year)”* |
| `as_of` | datetime | Yes | `SFSyncBatch.completed_at` | Sync batch time |

Composite UK: (`financial_account_id`, `date`, `timeframe`)

---

### 3.6 `AssetAllocationSlice`

Allocation segment — **two distinct scope calculations** (Workshop 6 / [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)). For `portfolio_orion`, clients get **one taxonomy dimension** — **by category**, at **household** and **account** levels ([07-portfolio P-02](/05-specs/07-portfolio/02-specify/#p-02--see-orion-asset-allocation)). The **by class** dimension specified at 1.0.0 was removed by the client email of 2026-09-02 (*“Asset Class Allocation - Remove.”*). No `class` rows are projected and the allocation response has **no** class member — it was deleted from the contract at OpenAPI 2.0.1 ([07-portfolio CHANGELOG 1.1.1](/05-specs/07-portfolio/changelog/)). The removal is recorded there and in the [ADR-044](/01-constitution/constitution/#adr-044--orion-portal-parity-for-v1-portfolio) amendment; the `class` enum value below is a storage value this build never writes, not a served dimension.

| `scope` value | Label | Data | Shown on |
|---|---|---|---|
| `portfolio_orion` | OnePoint BFG Portfolio allocation | Orion managed accounts only | Portfolio (household + account); Home portfolio allocation context |
| `planning_combined` | Overall / net worth allocation | Orion ∪ eMoney assets; Orion wins duplicates | Planning tab; Home net worth drill-down (if planning enabled) |

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | child `Household.sf_account_id` |  |
| `scope` | enum | Yes | Middleware (computed) | `portfolio_orion`, `planning_combined` |
| `scope_entity_id` | uuid |  | `FinancialAccount.id` | Null = household-level; set = account-level (same FA as Portfolio account detail) |
| `dimension` | enum | Yes | Middleware (computed) | `category` (Orion asset category). `class` is **never written and never served** for `portfolio_orion` — removed by the client on 2026-09-02 and absent from the response since OpenAPI 2.0.1. Planning scope may use a single planning taxonomy; do not reuse Orion codes. |
| `code` | string(64) | Yes | `SF <OrionPkgAllocation>.Code__c (TBD)` \| eMoney planning fields | Stable taxonomy code |
| `label` | string(80) | Yes | `SF <OrionPkgAllocation>.Label__c (TBD)` \| Middleware (computed) | Client-facing name for `code` |
| `value` | decimal(19,4) | Yes | `SF <OrionPkgAllocation>.Value__c (TBD)` \| Middleware (computed) | Dollar amount |
| `percent` | decimal(8,4) | Yes | Middleware (computed) | Weight of level total; 0–1 |
| `color_hex` | string(7) |  | Middleware (computed) | Optional UI theming (presentation layer) |
| `source_system` | enum | Yes | Middleware (computed) | `orion`, `emoney`, `combined` |
| `as_of` | datetime | Yes | `SFSyncBatch.completed_at` |  |

Rules (`portfolio_orion`): All slices are read from Salesforce Orion/OASP allocation rollups — household and account, **category only** (class rollups are not read, not projected and not served). Middleware does not compute allocation from holdings or Positions provider. Household `value` for a code equals the sum of account-level `value` for that code across visible managed FAs. Unclassified value belongs in an explicit Unclassified slice from SF. Never remap Orion slices into `planning_combined` taxonomy (or the reverse).

Do not use eMoney gauge embeds — middleware computes and serves slices; presentation is custom (Workshop 6).

> **`planning_combined` has no source today (2026-09-02).** The 26 Aug `financial-accounts` design
> revision returns no allocation of any kind — no planning rollup, and no per-account eMoney holdings
> from which one could be computed. [PL-03](/05-specs/08-planning/02-specify/#pl-03--see-planning-allocation)
> therefore serves `status: "unavailable"` with no slices. This is the specified behaviour, not a
> degradation: "allocation absent in Salesforce — status `unavailable`; slices are not invented."
> `portfolio_orion` is unaffected. The two taxonomies are never merged
> ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes)), so the absence of one
> cannot be covered by the other.

---

## 4. Planning (eMoney → Salesforce)

> **Source corrected 2026-09-02.** This section previously mapped planning to custom objects
> (`Planning_Overview__c`, `Financial_Goal__c`, `Expense_Item__c`). Callaway built it on **standard FSC
> objects** instead, exposed through one resource. The entities below are unchanged; only their
> provenance is restated to match what is actually served.
>
> | | |
> |---|---|
> | Resource | `POST /services/apexrest/mobile/v1/financial-accounts` (bulkified, `{"accountIds":[…]}` → `data[]` keyed by `requestedAccountId`) |
> | Plan | `FinancialPlan` WHERE `AccountId` = household; first row by `LastModifiedDate DESC` |
> | Goals | `FinancialGoal` WHERE `Household__c` = household — nested at `plan.goals[]`, present only when a plan exists |
> | Expenses | `PartyExpense` WHERE `PartyId` = household — sibling array, always present, possibly empty |
> | Linked accounts | **No source in the contract.** See §4.5 |
> | Allocation | **No source in the contract.** See §3.6 note |
>
> Response rules the mapper must honour: `financialPlanning` is always an object, never top-level null —
> absent data is `{"plan": null, "expenses": []}`. Keys under `financialPlanning` are snake_case.
> Percent fields are documented as 0–1 decimals via `toDecimalPercent`; **see the open discrepancy in
> [status.md](/04-integrations/status/)** — live `/financial-accounts` testing on 12 Aug returned
> percentage-scaled values on the portfolio half. Salesforce picklists arrive lower-snake-cased
> (`Housing` → `housing`, `IN_PROGRESS` → `in_progress`), which is **not** the same vocabulary as the
> enums this document declares; the mapper translates and does not assume.

### 4.1 `PlanningOverview`

Household financial plan snapshot — one active row per household.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `household_id` | uuid | PK, FK | `FinancialPlan.AccountId` → `plan.household_id` |  |
| `sf_planning_overview_id` | string(18) | UK | `FinancialPlan.Id` → `plan.sf_planning_overview_id` | Standard FSC object Id — name retained for continuity |
| `emoney_plan_external_id` | string(64) |  | `FinancialPlan.eMoney_External_ID__c` → `plan.emoney_plan_external_id` | **Pending metadata** — serialized `null` today |
| `total_assets` | decimal(19,4) |  | `FinancialPlan.Total_Assets__c` → `plan.total_assets` | **eMoney plan-level aggregate, not a sum of accounts.** May or may not already include the Orion-managed book — unresolved, see [ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns). Under [ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce) (Proposed) served as PL-02 total assets, as published |
| `total_liabilities` | decimal(19,4) |  | `FinancialPlan.Total_Liabilities__c` → `plan.total_liabilities` | Plan-level aggregate; no liability line items exist. Under ADR-071 (Proposed) served as PL-02 total liabilities; `0` is a real value |
| `net_worth` | decimal(19,4) |  | Middleware (computed) — proposed: `portfolio.householdNetWorth` (`(TBD)` source field) | **Middleware-computed** per [ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns). Omitted when the composition strategy is `unknown` — not defaulted, not inferred. **Proposed ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)):** calculated in Salesforce (Orion AUM in Salesforce + eMoney net worth less `managed_in_orion` accounts) and stored as published; omitted when null or undated |
| `emoney_net_worth` | decimal(19,4) |  | `FinancialPlan.Net_Worth__c` → `plan.net_worth` | **Reconciliation only — never served.** Compared against the computed value; divergence beyond threshold is logged ([ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) §4, [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation)). Not read under ADR-071 (Proposed) |
| `net_worth_ytd_change` | decimal(19,4) |  | `plan.net_worth_ytd_change` |  |
| `net_worth_ytd_change_pct` | decimal(8,4) |  | `plan.net_worth_ytd_change_pct` |  |
| `plan_probability_pct` | decimal(8,4) |  | `plan.plan_probability_pct` | 0–1 success probability |
| `monte_carlo_upside_pct` | decimal(8,4) |  | `plan.monte_carlo_upside_pct` |  |
| `monte_carlo_median_pct` | decimal(8,4) |  | `plan.monte_carlo_median_pct` |  |
| `monte_carlo_downside_pct` | decimal(8,4) |  | `plan.monte_carlo_downside_pct` |  |
| `plan_name` | string(255) |  | `plan.plan_name` |  |
| `insurance_cash_value` | decimal(19,4) |  | `plan.insurance_cash_value` | NW asset input ([ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation)). **Serialized `null` today** — additive term, its absence does not block NW |
| `home_real_estate_value` | decimal(19,4) |  | `plan.home_real_estate_value` | eMoney/Zillow home value ([ADR-043](/01-constitution/constitution/#adr-043--real-estate--zillow-home-value)). **Serialized `null` today** |
| `as_of` | datetime | Yes | `plan.as_of` \| sync time | Serialized `null` today. When null, every planning section is dated by the household's last planning sync ([E08 NFR-02](/05-specs/08-planning/02-specify/#source-and-as-of)) |
| `data_source` | string(64) |  | `financialPlanning.dataSource` | The planning sections' `sourceLabel`, stored **as Salesforce sent it**, null when absent or blank. The configured default (`eMoney`) is applied when serving, never stored |
| `household_net_worth_data_source` | string(64) |  | `portfolio.dataSource` | The `sourceLabel` of the Salesforce-composed net worth (`portfolio.householdNetWorth`, ADR-071), stored as sent. Default `Orion` applied when serving. A middleware-composed net worth (ADR-060) is labelled `Orion + eMoney` and stores nothing |
| `disclaimer_text` | string(512) |  | `plan.disclaimer_text` | e.g. "Planning values provided by eMoney; for informational purposes only." |

`plan` is `null` when the household has no `FinancialPlan`. That is the PL-01 "no active plan" case —
tab hidden, not an empty overview.

---

### 4.2 `FinancialGoal`

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `FinancialGoal.Household__c` → `goals[].household_id` |  |
| `sf_goal_id` | string(18) | UK | `FinancialGoal.Id` → `goals[].sf_goal_id` |  |
| `emoney_goal_external_id` | string(255) | UK | `FinancialGoal.eMoney_External_ID__c` → `goals[].emoney_goal_external_id` | Opaque: stored as sent, never parsed. Sent since late 2026 as two or three ids joined by `:` (`<guid>:<guid>:<suffix>`), 36–110 characters in the sandbox on 2026-12-02. Was string(64) while it was serialized `null` |
| `name` | string(255) | Yes | `goals[].name` | e.g. `Retirement` |
| `goal_type` | enum |  | `goals[].goal_type` | `retirement`, `education`, `purchase`, `legacy`, `other`. Arrives as a lower-snake-cased picklist — an unrecognised value maps to `other` and is logged, never dropped silently |
| `target_amount` | decimal(19,4) |  | `goals[].target_amount` |  |
| `funded_amount` | decimal(19,4) |  | `goals[].funded_amount` |  |
| `funded_pct` | decimal(8,4) | Yes | `goals[].funded_pct` | Progress bar |
| `probability_pct` | decimal(8,4) | Yes | `goals[].probability_pct` | Circular gauge |
| `target_year` | int | Yes | `goals[].target_year` | **Arrives as a string** (`"2032"` in the 26 Aug example). Middleware parses; an unparseable value omits the goal's target year rather than defaulting it |
| `status` | enum |  | `goals[].status` | `on_track`, `at_risk`, `off_track`. **The picklist does not use this vocabulary** — the 26 Aug example returns `in_progress`. Mapping is unresolved; see [status.md](/04-integrations/status/) |
| `sort_order` | int |  | Middleware (computed) |  |
| `as_of` | datetime |  | `goals[].as_of` | `null` in the 26 Aug example; falls back to the plan's `as_of` |

---

### 4.3 `ExpenseCategorySummary`

Roll-up for Expenses tab header and category donuts.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `PartyExpense.PartyId` → `expenses[].household_id` |  |
| `category_type` | enum | Yes | `expenses[].category_type` ← `PartyExpense.Type` | `essential`, `discretionary`, `goal_based`. **The picklist does not use this vocabulary** — the 26 Aug example returns `housing`. `PartyExpense.Type` is a spend category, not a planning classification; mapping is unresolved, see [status.md](/04-integrations/status/) |
| `label` | string(80) | Yes | Middleware (computed) |  |
| `annual_total` | decimal(19,4) | Yes | **Middleware (computed)** — Σ annualized `expenses[].amount` | `expenses[].annual_total` is a pending field serialized `null`, so the roll-up is computed from line items by annualizing `frequency`: `monthly` × 12, `annual` × 1, `one_time` excluded from a recurring annual total |
| `monthly_average` | decimal(19,4) |  | Middleware (computed) | `annual_total / 12` |
| `percent_of_total` | decimal(8,4) |  | Middleware (computed) |  |
| `period_start` | date |  | `expenses[].period_start` | Populated in the sandbox payloads (e.g. `2026-01-01`). The row's life-phase window: only rows whose window covers the section's `dataAsOf` are summed into `annual_total` (PL-06). Absent = open |
| `period_end` | date |  | `expenses[].period_end` | Populated in the sandbox payloads (e.g. `2048-06-21`). Exclusive. Absent = open |
| `as_of` | datetime |  | `expenses[].as_of` | **Pending metadata** — serialized `null` today; falls back to the plan's `as_of` |

---

### 4.4 `ExpenseLineItem`

Itemized expense list.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `PartyExpense.PartyId` → `expenses[].household_id` |  |
| `sf_expense_id` | string(18) | UK | `PartyExpense.Id` → `expenses[].sf_expense_id` |  |
| `name` | string(255) | Yes | `expenses[].name` ← `PartyExpense.Expense_Name__c` | **Pending metadata** — serialized `null` today. Without it an itemized list has no row labels, which is what blocks PL-06 itemized mode |
| `category_type` | enum | Yes | `expenses[].category_type` ← `PartyExpense.Type` | See §4.3 — picklist vocabulary mismatch, unresolved |
| `subcategory` | string(80) |  | `expenses[].subcategory` ← `PartyExpense.Subcategory__c` | **Pending metadata** — serialized `null` today |
| `amount` | decimal(19,4) | Yes | `expenses[].amount` ← `PartyExpense.TotalAmount` | Per occurrence, interpreted against `frequency` |
| `frequency` | enum |  | `expenses[].frequency` ← `PartyExpense.RecurrenceInterval` | `monthly`, `annual`, `one_time` (lower-snake-cased picklist) |
| `start_date` | date |  | `expenses[].start_date` ← `PartyExpense.StartDateTime` |  |
| `end_date` | date |  | `expenses[].end_date` ← `PartyExpense.EndDateTime` |  |
| `is_active` | boolean | Yes | `expenses[].is_active` ← `PartyExpense.Status` | **Arrives as a lower-snake-cased picklist string**, not a boolean — `"active"` in the 26 Aug example. Middleware maps; an unrecognised status is treated as inactive and logged |
| `as_of` | datetime |  | `expenses[].as_of` | **Pending metadata** — serialized `null` today |

---

### 4.5 `LinkedExternalAccount`

eMoney account aggregation — bank, credit, held-away assets. Workshop 6: Planning → Accounts tab shows **client-linked** aggregation accounts only (connection admin + broken-link fix). Orion-managed accounts appear on Portfolio tab. Investment accounts linked via eMoney feed **planning_combined** allocation and net worth.

Workshop 10 / ADR lock: Linking is **institution-first** (search + popular → auth → select accounts via WebView). Manual held-away entry is **Won't** for this delivery ([ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry)). Nickname write-back is **Won't** ([ADR-042](/01-constitution/constitution/#adr-042--account-nickname-write-back)) — display nickname if present in SF. Institution name required on rows.

> ### Requested of Callaway — not yet in the resource
>
> The 26 Aug `financial-accounts` design revision returns `portfolio` and `financialPlanning`
> (`plan` + `expenses`) and nothing else: no linked-account array, no `Linked_Account__c` mapping, no
> relink URL. The `Source` column below therefore records **what was asked for on 27 August**, as a
> separate entity from `financialAccounts[]`, rather than a mapping that exists today.
>
> **This does not hold up E08.** `/planning/linked-accounts` ships contract-exact and fixture-backed;
> the live path serves an empty list with an honest `dataAsOf` and populates when the array lands —
> an adapter change, not a middleware redesign. What the absence does explain is why
> `plan.total_assets` is currently the only eMoney asset figure available, and why it cannot be
> decomposed ([ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns)).
>
> **Salesforce marks; middleware excludes**
> ([ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)).
> Rows here and rows in `portfolio.financialAccounts[]` are mutually exclusive in what the client is
> shown, because rows inside that array are summed into the portfolio rollups and net worth, and a row
> present in both is money the client is shown twice.
>
> Salesforce **matches** — it is the only party holding both unmasked numbers — and returns
> `matched_financial_account_id` on the eMoney row. It does **not** drop the row: an upstream deletion
> is indistinguishable from a household with no held-away accounts. Middleware excludes the marked row,
> which is where Orion precedence and the ADR-060 net-worth composition are enforced.
>
> Middleware cannot infer the match. The **Orion** side is where an account number exists for us at
> all, and our projection of it keeps only the masked form
> ([ADR-059](/01-constitution/constitution/#adr-059--account-numbers-are-masked-to-three-digits),
> scoped to §3.4 `FinancialAccount` — *not* to this table, which carries no account number). On top of
> that the two arrays use different id spaces (eMoney ids here, Salesforce record Ids there), so
> comparing them directly is dead code.
>
> **A bare `isManaged` flag is not acted on** — it currently reads `true` on accounts whose custodian
> is `"Outside Account"`, so excluding on it would hide real held-away accounts. Such rows are kept and
> reported.
>
> **Note this table specifies no account-number field.** If the unmasked eMoney number does not reach
> Salesforce, neither side can match — confirm with Callaway before relying on the marker.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `SF Linked_Account__c.Account__c` |  |
| `emoney_account_external_id` | string(64) | UK | `eMoney AggregatedAccount.id` |  |
| `institution_name` | string(255) | Yes | `eMoney AggregatedAccount.institutionName` → `SF Linked_Account__c.Institution_Name__c` | Required for display |
| `account_name` | string(255) |  | `eMoney AggregatedAccount.accountName` → `SF Linked_Account__c.Account_Name__c` | Institution-provided or default label |
| `nickname` | string(80) |  | `eMoney AggregatedAccount.nickname` → `SF Linked_Account__c.Nickname__c` (TBD) | Display only; client rename write-back Won't ([ADR-042](/01-constitution/constitution/#adr-042--account-nickname-write-back)) |
| `account_type` | enum | Yes | `eMoney AggregatedAccount.type` → `SF Linked_Account__c.Account_Type__c` | `checking`, `savings`, `credit`, `mortgage`, `investment`, `other` |
| `linked_by` | enum | Yes | Middleware (computed) | `client` (self-linked aggregation) or `manual` (historical SF only — create path Won't [ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry)); Orion-managed FAs never appear here |
| `is_manual` | boolean | Yes | Middleware (computed) \| eMoney / SF manual flag | Always `false` for create path this delivery ([ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry) Won't); may be true if historical SF data |
| `feeds_planning` | boolean | Yes | Middleware (computed) | `true` for investment/held-away types that roll into `planning_combined` allocation |
| `connection_status` | enum | Yes | `eMoney AggregatedAccount.connectionStatus` → `SF Linked_Account__c.Connection_Status__c` | `connected`, `broken`, `pending`, `disconnected` |
| `balance` | decimal(19,4) |  | `eMoney AggregatedAccount.balance` → `SF Linked_Account__c.Balance__c` | May hide if broken |
| `currency` | string(3) |  | — |  |
| `last_sync_at` | datetime |  | `eMoney AggregatedAccount.lastSyncAt` → `SF Linked_Account__c.Last_Sync_At__c` |  |
| `last_sync_error_code` | string(64) |  | `eMoney AggregatedAccount.errorCode` |  |
| `last_sync_error_message` | string(512) |  | `eMoney AggregatedAccount.errorMessage` | Client-safe message |
| `relink_url` | string(2048) |  | `SF Linked_Account__c.Relink_Url__c (TBD)` ← eMoney sync | WebView deep link for broken connections (**PL-09**); field name TBD with Callaway |
| `matched_financial_account_id` | string(18) |  | Salesforce (computed) — **requested** | The `FinServ__FinancialAccount__c` this eMoney account was matched to, when Orion also manages it. The ADR-061 marker: present ⇒ middleware excludes the row from Planning (Orion wins). Absent ⇒ the account is genuinely client-linked |
| `as_of` | datetime |  | `eMoney AggregatedAccount.asOf` → `SF Linked_Account__c.As_Of__c` |  |

---

## 5. Documents

> API: [09-documents/05-contracts/openapi.yaml](/05-specs/09-documents/05-contracts/openapi/) · Global: [integrations/vault.md](/04-integrations/vault/) · Pack port: [vault.md](/05-specs/09-documents/05-contracts/vault/)

### 5.1 `Document`

eMoney Vault document metadata — binary in vault, not middleware.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | `Vault Document.householdId` (TBD) |  |
| `vault_document_external_id` | string(64) | UK | `Vault Document.id` |  |
| `name` | string(255) | Yes | `Vault Document.name` |  |
| `document_type` | enum | Yes | `Vault Document.type` | `statement`, `tax`, `contract`, `plan`, `other` |
| `status` | enum | Yes | `Vault Document.status` | See §9.3 |
| `uploaded_at` | datetime | Yes | `Vault Document.uploadedAt` |  |
| `uploaded_by` | enum | Yes | `Vault Document.uploadedBy` | `client`, `advisor`, `system` |
| `file_size_bytes` | bigint |  | `Vault Document.fileSize` |  |
| `mime_type` | string(128) |  | `Vault Document.mimeType` |  |
| `requires_signature` | boolean | Yes | `Vault Document.requiresSignature` \| `DocuSign Envelope.status` | Needs-signature list; in-app sign out of scope ([DOC-08](/05-specs/09-documents/02-specify/#doc-08--sign-document-in-app)) |
| `external_sign_url` | string(2048) |  | `Vault Document.signUrl` (TBD) | External signing URL when vault provides one |
| `signature_envelope_id` | uuid | FK | `DocuSign Envelope.envelopeId` | → `DocumentSignatureEnvelope` (future) |
| `download_url` | string(2048) |  | Middleware (computed) | Short-lived signed URL |
| `download_expires_at` | datetime |  | Middleware (computed) |  |
| `is_archived` | boolean | Yes | `Vault Document.isArchived` |  |
| `tags` | string[] |  | `Vault Document.tags` |  |

---

### 5.2 `DocumentSignatureEnvelope` (future)

DocuSign signing workflow — out of scope until in-app signing ships ([DOC-08](/05-specs/09-documents/02-specify/#doc-08--sign-document-in-app)).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `document_id` | uuid | FK | `DocuSign Envelope.documentId` |  |
| `docusign_envelope_id` | string(64) | UK | `DocuSign Envelope.envelopeId` |  |
| `status` | enum | Yes | `DocuSign Envelope.status` | `sent`, `delivered`, `signed`, `completed`, `declined`, `voided` |
| `signer_client_user_id` | uuid | FK | `DocuSign Envelope.signerId` | → `ClientUser.id` |
| `sent_at` | datetime |  | `DocuSign Envelope.sentDateTime` |  |
| `completed_at` | datetime |  | `DocuSign Envelope.completedDateTime` |  |
| `identity_verification_method` | enum |  | `DocuSign Envelope.identityVerification` | `email_code`, `sms`, `kba` |
| `signed_vault_document_id` | string(64) |  | `Vault Document.id` (completed copy) | Completed copy location |

---

### 5.3 `ClientDocumentSeen` (`client_document_seen`)

*Added 2026-10-27, recorded 2026-12-04 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push) as amended).*
One person has opened, or dismissed the alert for, one vault document. Middleware-only; nothing goes to
Salesforce or the vault.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `client_user_id` | uuid | PK, FK | `ClientUser.id` | Per **person**, not per household: a document filed for a couple is new to each of them until each has opened it |
| `client_document_id` | uuid | PK, FK | `Document.id` | |
| `seen_at` | datetime | Yes | Middleware | When it was first marked |

The pair is the key, so marking a document twice is one row. Deleting the document or the person deletes
its rows. Written by `POST /api/v1/documents/{id}/seen` and by dismissing a `document_uploaded` alert;
read by that alert and by `Document.isNew` ([09-documents](/05-specs/09-documents/05-contracts/openapi/)).

---

## 6. Insights & content

### 6.1 `InsightArticle`

Market commentary and firm content. V1: external blog/news feed normalized through a **standardized feed document** ([06-insights/05-contracts/feed.md](/05-specs/06-insights/05-contracts/feed/); [ADR-017](/01-constitution/constitution/#adr-017--insights-v1--rsswebsite-feed)). V2: per-client topic preferences + agentic selection.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware | |
| `external_id` | string(512) | UK | Feed item `id` (RSS guid / Atom id / JSON Feed id) | Source system Id. **Widened from 64 on 2026-08-24:** an RSS `guid` is commonly the post permalink, and all ten items on the live OnePoint feed are 73–128 characters — a 64-char column rejected every article the firm publishes. Note the consequence of permalink-as-id: a slug change reads as a new article |
| `tag` | string(64) |  | Feed `tags[0]` | e.g. `Markets`, `Planning` |
| `title` | string(255) | Yes | Feed `title` | |
| `excerpt` | string(512) |  | Feed `summary` (or derived) | Card teaser. **Not required** — RSS carries no summary and derivation yields nothing usable on most live items; omitted rather than falling back to the title |
| `body_html` | text |  | Feed `contentHtml` | In-app detail when present. **Not stored in V1 (2026-08-24):** no feed format this delivery adapts publishes an article body — RSS `content:encoded` is a teaser of roughly a hundred words, and one live item carries none — so the column was removed rather than left permanently null. The property is on neither the wire nor the mobile contract, absent on the wire, which is what makes IC-01 fall through to the WebView. A CMS or JSON Feed adapter with real bodies reinstates it, together with the `feed.md` §6 sanitisation requirement that only applies once something is rendered in-app |
| `body_url` | string(2048) |  | Feed `url` | WebView target when no HTML body |
| `author_name` | string(128) | Yes | Feed `authors[0].name` | |
| `author_role` | enum |  | Feed `authors[0].role` | `investment_committee`, `planning`, `advisor`, `technology`, `cio`, `other` |
| `author_sf_user_id` | string(18) |  | Optional map if advisor-authored | Rare in V1 feed |
| `published_at` | datetime | Yes | Feed `publishedAt` | |
| `audience` | enum |  | Feed `audience` | Stored; **ignored for V1 filtering** (`all`) |
| `is_featured` | boolean |  | Feed `featured` | Optional Home boost |
| `thumbnail_url` | string(2048) |  | Feed `imageUrl` | |
| `status` | enum | Yes | Feed `status`, or **synthesized** `published` for feed formats that carry no status | Only `published` served to mobile; `draft` / `archived` skipped. RSS has no status concept — a public feed contains published items by definition, and the adapter records that assumption. This is the one permitted synthesis; it invents no client-visible value |

Mobile contract: [openapi.yaml](/05-specs/06-insights/05-contracts/openapi/). Salesforce is **not** the V1 content store (flag only).

---

## 7. Team & scheduling

### 7.1 `TeamMember`

Advisory team member displayed to client.

> **Membership does not come from `AccountTeamMember`.** Superseded by Callaway's advisor-location
> plan and recorded in [05-my-team salesforce.md §2.1](/05-specs/05-my-team/05-contracts/salesforce/):
> the team resolves through `Account.Related_Division__c` and the Public Group whose `Name` matches
> `Division__c.Name` — primary advisor is `Related_Division__r.OwnerId`, the rest are active Users who
> are **direct** members of that group. Nested groups are not followed; `Primary_Advisor_Relationship__c`
> and `Secondary_Advisor_Relationship__c` are ruled out explicitly.
>
> The Division hangs off the **family** (Household record type). The resolution runs inside the Apex
> behind `/services/apexrest/mobile/v1/team`; middleware consumes the resolved list and never runs
> these queries. The `AccountTeamMember.*` names in the Source column below are the field names the
> resource returns per member — they are **not** a statement about how membership is decided.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `sf_user_id` | string(18) | UK | `SF User.Id` \| `SF AccountTeamMember.UserId` | User or Contact Id |
| `client_account_id` | uuid | FK | `SF AccountTeamMember.AccountId` → parent `ClientAccount.sf_account_id` | Team on parent Account |
| `first_name` | string(80) | Yes | `SF User.FirstName` |  |
| `last_name` | string(80) | Yes | `SF User.LastName` |  |
| `display_name` | string(160) | Yes | `SF User.Name` |  |
| `role` | string(80) | Yes | `SF AccountTeamMember.TeamMemberRole` | Display role string |
| `role_type` | enum |  | `SF AccountTeamMember.Role_Type__c (TBD)` | `advisor`, `associate`, `cpa`, `estate`, `operations`, `other` |
| `email` | string(255) | Yes | `SF User.Email` | `mailto:` target |
| `phone` | string(40) |  | `SF User.Phone` | `tel:` target |
| `photo_url` | string(2048) |  | `SF User.FullPhotoUrl` \| `SF User.SmallPhotoUrl` | Else initials avatar. *Amended 2026-11-18:* The URL Salesforce sends. **Never served**: it needs a Salesforce session. The API's `photoUrl` points at the stored copy in §7.3, or is omitted when there is none |
| `initials` | string(4) | Yes | Middleware (computed) |  |
| `is_primary` | boolean | Yes | `SF AccountTeamMember.Is_Primary__c (TBD)` | Lead advisor |
| `sort_order` | int | Yes | `SF AccountTeamMember.Sort_Order__c (TBD)` | Home shows first 3 |
| `is_client_facing` | boolean | Yes | `SF AccountTeamMember.Mobile_Client_Facing__c (TBD)` | Explicit mobile include; default true for known client-facing roles |
| `scheduling_enabled` | boolean |  | `SF AccountTeamMember.Mobile_Scheduling_Enabled__c (TBD)` | Member-level gate for Schedule (AND household `team_scheduling`) |
| ~~`is_active`~~ | — | — | — | **Not projected.** `User.IsActive` is enforced inside the Callaway resource (confirmed 2026-08-11), so only active members are ever returned and there is nothing for middleware to store or filter on. A departed member disappears from the payload rather than arriving flagged inactive — see [05-my-team salesforce.md](/05-specs/05-my-team/05-contracts/salesforce/) §2.2 |

---

### 7.2 `MeetingType`

Bookable meeting offer for a team member. **Provider-agnostic** — this delivery filled by the Calendly scheduling adapter; a future provider must map into the same shape ([05-my-team/05-contracts/scheduling.md](/05-specs/05-my-team/05-contracts/scheduling/)).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware | Stable per member + provider event type |
| `team_member_id` | uuid | FK | → `TeamMember` | |
| `name` | string(128) | Yes | SchedulingProvider | Display name — e.g. `Portfolio Review` |
| `duration_minutes` | int | Yes | SchedulingProvider | 15, 30, 60 |
| `scheduling_url` | string(2048) | Yes | SchedulingProvider | HTTPS deep-link / WebView target (Calendly EventType URL this delivery) |
| `description` | string(512) |  | SchedulingProvider | |
| `is_active` | boolean | Yes | SchedulingProvider | Inactive omitted from default client list |
| `sort_order` | int |  | Middleware (computed) | |
| `provider` | enum | Yes | Middleware config | `calendly` (this delivery); additional values require adapter + config only |
| `provider_ref` | string(255) |  | SchedulingProvider | External id for sync/debug — **not** returned to mobile |

Mobile OpenAPI exposes `schedulingUrl` only — never `provider` / `provider_ref` ([openapi.yaml](/05-specs/05-my-team/05-contracts/openapi/)).

---

### 7.3 `AdvisorPhoto`

A team member's photo, downloaded from Salesforce by the team pass and served at
`GET /api/v1/team/photos/{sfUserId}`. One row per advisor, shared by every household whose team they
are on. Rules: [05-my-team 02-specify.md MT-01](/05-specs/05-my-team/02-specify/#mt-01--browse-and-reach-my-advisory-team)
and [salesforce.md §4.1](/05-specs/05-my-team/05-contracts/salesforce/#41-advisor-photos).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `sf_user_id` | string(18) | PK | `SF User.Id` | Same value as `TeamMember.sf_user_id` |
| `source_url` | string(2048) |  | `TeamMember.photo_url` at download time | Downloaded again only when this differs from what Salesforce sends now |
| `content_type` | string(32) |  | Salesforce response | `image/jpeg`, `image/png` or `image/gif` only |
| `bytes` | binary |  | Salesforce response | At most 1 MB |
| `version` | string(16) |  | Middleware (computed) | First 16 hex characters of the SHA-256 of `bytes`; the `v` in `photoUrl` and the `ETag` |
| `fetched_at` | timestamptz |  | Middleware | Last successful download |
| `failed_url` | string(2048) |  | Middleware | The URL whose last download failed |
| `failed_at` | timestamptz |  | Middleware | When it failed. `failed_url` is not tried again until one hour after this |

`source_url`, `content_type`, `bytes`, `version` and `fetched_at` are set together or not at all. A row
with only `failed_url` / `failed_at` is an advisor whose first download failed: nothing is served for
them and `photoUrl` is omitted. A successful download clears both failure columns.

A row is deleted when Salesforce sends no photo URL for that user, or the user is no longer on any
household's team. A failed download keeps the stored photo, if any, and sets only the failure columns.

---

## 8. Alerts & actions

> API: [10-alerts/05-contracts/openapi.yaml](/05-specs/10-alerts/05-contracts/openapi/) · Computation: [computation.md](/05-specs/10-alerts/05-contracts/computation/)

### 8.1 `Alert`

Action Required item — drives Home section and notification badge.
*Amended 2026-10-30 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* the badge counts every open alert; the Home section shows the action types only, not the arrival types `insight_published` and `document_uploaded`. `related_entity_type` gains `insight` (2026-09-15).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `household_id` | uuid | FK | — |  |
| `client_user_id` | uuid | FK | — | If user-specific |
| `alert_type` | enum | Yes | Middleware (computed) | See §9.4 |
| `severity` | enum | Yes | Middleware (computed) | `info`, `warning`, `critical` |
| `title` | string(255) | Yes | `SF Client_Alert__c.Title__c` \| Middleware (computed) |  |
| `message` | string(512) |  | `SF Client_Alert__c.Message__c` \| Middleware (computed) |  |
| `action_label` | string(64) |  | Middleware (computed) | e.g. `Sign`, `Relink` |
| `action_deep_link` | string(2048) |  | Middleware (computed) | In-app route or URL |
| `related_entity_type` | enum |  | Middleware (computed) | `document`, `linked_account`, `profile` |
| `related_entity_id` | uuid |  | Middleware (computed) |  |
| `status` | enum | Yes | `SF Client_Alert__c.Status__c` \| Middleware | `open`, `dismissed`, `resolved` |
| `created_at` | datetime | Yes | `SF Client_Alert__c.CreatedDate` \| Middleware |  |
| `resolved_at` | datetime |  | `SF Client_Alert__c.Resolved_At__c` |  |
| `expires_at` | datetime |  | `SF Client_Alert__c.Expires_At__c (TBD)` |  |

---

### 8.2 `NotificationSummary`

Denormalized badge counts for `/home` and bell icon.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `client_user_id` | uuid | PK, FK | `ClientUser.id` |  |
| `total_open_count` | int | Yes | Middleware Σ `Alert.status=open` | Bell badge |
| ~~`pending_signature_count`~~ | — | — | — | **Not served.** [E10's OpenAPI](/05-specs/10-alerts/05-contracts/openapi/) never declared it and [AR-04](/05-specs/10-alerts/02-specify/) is Won't, so it could only ever have been a permanent zero — a count of a list the client cannot reach. Returns with in-app signing ([DOC-08](/05-specs/09-documents/02-specify/)) |
| `broken_linked_account_count` | int | Yes | Middleware Σ `LinkedExternalAccount.connection_status=broken` |  |
| `profile_attention_count` | int |  | Middleware (computed) | V2 |
| `computed_at` | datetime | Yes | Middleware |  |

---

## 9. Reference enumerations

### 9.1 `AccountType` (managed portfolio)

Maps from `Orion Registration.AccountType` \| `Orion Account.AccountType` → middleware enum.

| Value | Display label |
|---|---|
| `brokerage` | Brokerage |
| `traditional_ira` | Traditional IRA |
| `roth_ira` | Roth IRA |
| `sep_ira` | SEP IRA |
| `401k` | 401(k) |
| `trust` | Trust |
| `custodial` | Custodial |
| `joint` | Joint |
| `other` | Other |

### 9.2 `AssetClass`

Maps from `Orion ProductCategory.Name` → middleware enum.

| Value | Display label |
|---|---|
| `us_equity` | US Equity |
| `intl_equity` | International Equity |
| `fixed_income` | Fixed Income |
| `cash` | Cash & Equivalents |
| `alternatives` | Alternatives |
| `real_assets` | Real Assets |
| `other` | Other |

### 9.3 `DocumentStatus`

| Value | Description |
|---|---|
| `available` | Ready to view/download |
| `needs_signature` | Awaiting client signature |
| `signed` | Completed signature |
| `archived` | Historical |
| `processing` | Upload/processing |

### 9.4 `AlertType`

| Value | Source field(s) |
|---|---|
| `document_signature_pending` | `Vault Document.requiresSignature` \| `DocuSign Envelope.status` |
| `linked_account_broken` | `eMoney AggregatedAccount.connectionStatus=broken` → `SF Linked_Account__c` |
| `missing_required_field` | `SF Account` (Person Account) required field gaps — phone, address |
| `profile_proposal_decided` | `SF Mobile_Profile_Proposal__c` staff decision event |
| `document_uploaded` | `Vault Document.uploadedAt` (recent) — not in Must AR set. *Amended 2026-09-15 ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* Must, [AR-16](/05-specs/10-alerts/02-specify/#ar-16--see-a-new-document-in-my-vault); one row per document since 2026-10-27 |
| `insight_published` | *Added 2026-09-15:* `InsightArticle.published_at` after the client's Insights mark — Must, [AR-15](/05-specs/10-alerts/02-specify/#ar-15--see-newly-published-insights) |
| `planning_update` | `eMoney Plan.asOf` (changed) — Should ([AR-10](/05-specs/10-alerts/02-specify/#ar-10--see-a-planning-update-notice)) |
| `money_movement_complete` | `Orion Transaction` \| custodian feed (TBD) — Won't ([AR-13](/05-specs/10-alerts/02-specify/#ar-13--see-money-movement-alerts)) |
| `advisor_activity` | `SF Activity` / `SF Task` (TBD) — Won't ([AR-12](/05-specs/10-alerts/02-specify/#ar-12--see-advisor-activity-feed-alerts)) |
| `general` | Advisor-authored / persisted — Won't until ADR ([ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)) |

---

## 10. Sync & cache (middleware internal)

### 10.1 `SFSyncBatch`

Tracks middleware Salesforce REST pull — aligned with client's daily Orion/eMoney → SF sync (~7 AM ET).

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `id` | uuid | PK | Middleware |  |
| `batch_type` | enum | Yes | Middleware | `full_daily`, `delta` |
| `started_at` | datetime | Yes | Middleware | Scheduled after SF upstream sync |
| `completed_at` | datetime |  | Middleware | Drives `data_as_of` |
| `status` | enum | Yes | Middleware | `running`, `success`, `failed` |
| `households_processed` | int |  | Middleware |  |
| `sf_objects_synced` | string[] |  | Middleware | e.g. `Account`, `OASP_FSC__Custodian__c`, `FinServ__FinancialAccount__c`, `FinServ__FinancialHolding__c (TBD)` |
| `error_summary` | text |  | Middleware |  |

---

### 10.2 `SFEntitySnapshot` (optional)

Denormalized JSON cache for complex SF payloads (e.g. holdings array, performance series) when not normalized to rows.

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `entity_type` | string(64) | PK | Middleware | e.g. `holdings`, `performance` |
| `financial_account_id` | uuid | PK, FK | `FinancialAccount.id` |  |
| `payload_json` | jsonb |  | SF REST response (serialized) |  |
| `cached_at` | datetime | Yes | Middleware |  |
| `expires_at` | datetime | Yes | Middleware | Next daily refresh |
| `sf_raw_hash` | string(64) |  | Middleware (computed) | Change detection |

---

### 10.3 `EMoneySyncState`

| Attribute | Type | Req | Source | Description |
|---|---|:---:|---|---|
| `household_id` | uuid | PK, FK | `SF Planning_Overview__c.Account__c` |  |
| `last_full_sync_at` | datetime |  | `eMoney Sync.lastFullSyncAt` |  |
| `last_sync_status` | enum |  | `eMoney Sync.status` → `SF EMoney_Sync_State__c.Status__c (TBD)` | `success`, `partial`, `failed` |
| `fields_mapped_count` | int |  | `SF EMoney_Sync_State__c.Fields_Mapped_Count__c (TBD)` | V1 minimal field set |
| `sync_error` | string(512) |  | `eMoney Sync.error` → `SF EMoney_Sync_State__c.Error__c (TBD)` |  |

---

## 11. Relationship matrix

| From | To | Cardinality | Join key | Notes |
|---|---|:---:|---|---|
| `ClientAccount` | `ClientUser` | 1:N | `client_account_id` | Person Accounts via `Account.Primary_Account__pc` |
| `ClientAccount` | `Household` | 1:N | `client_account_id` | Orion child Accounts via `ParentId` |
| `ClientAccount` | `TeamMember` | 1:N | `client_account_id` | Resolved by Callaway from the parent's Related Division — not `AccountTeamMember` |
| `ClientUser` | `ClientInvite` | 1:0..1 | `sf_person_account_id` | Provisioning audit |
| `ClientUser` | `ClientLink` | 1:N | `client_user_id` | §1.5 — at most one live token per `purpose`; minting a new one revokes the previous |
| `ClientInvite` | `ClientLink` | 1:0..1 | `invite_id` | Invite tokens only; null for `purpose = reset` |
| `ClientUser` | `Household` | N:M | `household_ids` / `active_household_id` | All children under parent; **UX TBD** |
| `Household` | `HouseholdFeatureFlags` | 1:1 | `household_id` | Per Orion child household |
| `Household` | `FinancialAccount` | 1:N | `household_id` | `FinServ__FinancialAccount__c.FinServ__Household__c` → child `Account` |
| `Custodian` | `FinancialAccount` | 1:N | `custodian_id` | Via `OASP_FSC__Custodian__c` lookup — §3.2 |
| `FinancialAccount` | `Holding` | 1:N | `financial_account_id` | SF Tier A ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)); empty if not synced |
| `FinancialAccount` | `FinancialAccountRole` | 1:N | `financial_account_id` | Per-person visibility when FAR populated |
| `FinancialAccount` | `PerformanceDataPoint` | 1:N | `financial_account_id` | Per timeframe |
| `Household` | `PlanningOverview` | 1:1 | `household_id` | May be on child — confirm with Callaway |
| `Household` | `FinancialGoal` | 1:N | `household_id` |  |
| `Household` | `ExpenseLineItem` | 1:N | `household_id` |  |
| `Household` | `LinkedExternalAccount` | 1:N | `household_id` | eMoney agg |
| `Household` | `Document` | 1:N | `household_id` |  |
| `Household` | `Alert` | 1:N | `household_id` |  |
| `AdvisorBookFeatureDefaults` | `ClientAccount` | 1:N | `primary_advisor_sf_user_id` | Defaults on book transfer |
| `FirmFeaturePolicy` | — | — | `feature_key` | Firm-mandatory features |
| `Document` | `DocumentSignatureEnvelope` | 1:0..1 | `signature_envelope_id` | V2 |
| `TeamMember` | `MeetingType` | 1:N | `team_member_id` | Via SchedulingProvider (V1 Calendly) |
| `ClientUser` | `NotificationSummary` | 1:1 | `client_user_id` |  |

---

## 12. API aggregate DTOs (mobile-facing)

Composite payloads returned by middleware — not separate tables but documented for alignment.

> **Casing.** Field names in this section are written in the `snake_case` this document uses for every
> entity, so a DTO field and the column behind it read the same. **The wire is `camelCase`**: every
> `05-contracts/openapi.yaml` fragment serialises `net_worth` as `netWorth`, `action_required` as
> `actionRequired`, `notification_summary` as `notificationSummary`. Serialisation is ASP.NET Core's
> web default; no naming policy is configured, and none should be added without changing this note.
> **`GET /home` has no OpenAPI fragment** — E04 is a composite pack and ships none — so for §12.2 this
> table plus this rule *are* the wire contract. For every other DTO here the pack's own fragment is
> authoritative for the name a client sees, and this table for what the field is and where it comes
> from. Where a specify quotes a wire field, it uses the camelCase spelling.

### 12.1 `GET /me`

| Field | Type | Source entities |
|---|---|---|
| `user` | `ClientUser` | §1.2 |
| `client_account` | `ClientAccount` | §1.1 |
| `households` | `Household[]` | §3.1 — all children under parent |
| `active_household` | `Household` | §3.1 — `ClientUser.active_household_id` or `is_primary` |
| `feature_flags` | `HouseholdFeatureFlags` (effective) | §2.3 merged with §2.1–§2.2 for active household |
| `notification_summary` | `NotificationSummary` | §8.2 |

### 12.2 `GET /home`

| Field | Type | Source entities |
|---|---|---|
| `greeting_name` | string | `ClientUser.preferred_name` \| `ClientUser.first_name` |
| `net_worth` | object | `PlanningOverview` — **only when `planning_enabled`**; middleware-computed Orion ∪ eMoney |
| `portfolio_summary` | object | Same shape as `GET /portfolio/summary` ([P-01](/05-specs/07-portfolio/02-specify/#p-01--browse-portfolio-summary)) — household total, `dataAsOf`, flagged YTD realized gain/loss. Independent of `portfolio_allocation`. Omitted when portfolio is disabled, the household has never been synced, or it has no accounts ([P-07](/05-specs/07-portfolio/02-specify/#p-07--see-portfolio-context-on-home)) |
| `portfolio_allocation` | `AssetAllocationSlice[]` | §3.6 `scope=portfolio_orion` — household Orion allocation (category and/or class); links to Portfolio |
| `planning_allocation` | `AssetAllocationSlice[]` | §3.6 `scope=planning_combined` — only when planning enabled; may link to Planning |
| `action_required` | `Alert[]` | §8.1 (open only). *Amended 2026-10-30:* action types only — the arrival types stay on `GET /api/v1/alerts` ([computation.md §4.1](/05-specs/10-alerts/05-contracts/computation/)); `notification_summary` still counts them |
| `insights_preview` | `InsightArticle[]` | §6.1 (max 2) |
| `team_preview` | `TeamMember[]` | §7.1 (max 3) |
| `notification_summary` | `NotificationSummary` | §8.2 |
| `data_as_of` | timestamp | Freshness of the composite; omitted until there is one |

**Source labels.** `net_worth`, `portfolio_summary`, `portfolio_allocation` and `planning_allocation` each carry their own `sourceLabel` beside their own `dataAsOf`, with the same value and rules as the endpoint they mirror ([E07](/05-specs/07-portfolio/02-specify/#source-and-as-of), [E08](/05-specs/08-planning/02-specify/#source-and-as-of)). The composite has no label of its own: it mixes sources.

**Omission is the mechanism.** Every field on this composite is omitted when it has no value — never
sent as null, an empty array, or a zero. A zero count is a statement about a domain, and the domains
that would make that statement are not all built yet. As of 2026-08-27 the response carries
`greeting_name`, `team_preview`, `insights_preview`, `notification_summary` and `data_as_of`;
`net_worth`, `portfolio_allocation`, `planning_allocation` and `action_required` are specified here and
land with E07, E08 and E10.

A client tells the two kinds of absence apart using the flags it already holds: **flag off** means the
section is not for this household and stays hidden; **flag on but field absent** means the owning pack
has not landed, which is the placeholder case ([E04 §3](/05-specs/04-home/01-overview/)).

### 12.3 `GET /portfolio/accounts/{id}`

| Field | Type | Source entities |
|---|---|---|
| `account` | `FinancialAccount` | §3.3 |
| `custodian` | `Custodian` | §3.2 — via `FinancialAccount.custodian_id` |
| `holdings` | `Holding[]` | §3.4 |
| `performance` | `PerformanceDataPoint[]` | §3.5 |
| `as_of` | datetime |  |

### 12.4 `GET /profile` (this delivery)

| Field | Type | Source |
|---|---|---|
| `user` | `ClientUser` | §1.2 — personal info, address (`mailing_*`), `client_since`, profile workflow fields |
| `suitability` | object | Nested **C-06** Must subset of §1.2: `risk_tolerance`, `time_horizon`, `investment_objective`, `liquidity_needs` (omit until SF field confirmed), `income_range`, `net_worth_range`; optional extras when present: `investment_experience`, `last_reviewed_at`, `next_review_at` |

---

## 13. External object mapping (working)

### 13.1 Salesforce

| Middleware entity | Salesforce object (working) | Notes |
|---|---|---|
| `ClientAccount` | `Account` (parent) | Parent CRM wrapper; Orion children via `Account.ParentId`, Person Accounts via `Account.Primary_Account__pc` — §1.1 |
| `Household` | `Account` (child / **Client Entity** RT) | `ParentId` → parent; `IsPersonAccount = false`; `OASP_FSC__Category__c` = `Household` — §3.1 |
| `ClientUser` | `Account` (Person Account) + IdP | `IsPersonAccount = true`; standard Person Account fields + FSC `FinServ__*` (`__c` on Account, `__pc` from Contact) — §1.2; write-back `Okta_User_Id__c` → `idp_subject` — §13.3 |
| `Mobile_Profile_Proposal__c` | `Mobile_Profile_Proposal__c` | Profile edit proposals — §1.3a · [E02](/05-specs/02-users/05-contracts/salesforce/) |
| `ClientInvite` | Middleware-only OR `Client_Invite_Log__c` | Audit optional in SF; SF `Mobile_Invite_Status__c` includes `not_invited` without a row |
| `HouseholdFeatureFlags` | `Mobile_Feature_Flags__c` | Lookup → **child** Account |
| `AdvisorBookFeatureDefaults` | `Advisor_Book_Feature_Defaults__c` | Keyed by advisor User; `Feature_Key__c` = CFG-04 snake_case |
| `FirmFeaturePolicy` | `Firm_Feature_Policy__c` | Firm-wide mandatory; `Feature_Key__c` = CFG-04 snake_case |
| `AdminImpersonationSession` | `Admin_Impersonation_Log__c` | Optional audit — §1.4 |
| `Custodian` | `OASP_FSC__Custodian__c` | Orion Data Sync for FSC reference data — §3.2 |
| `FinancialAccount` | `FinServ__FinancialAccount__c` | `FinServ__Household__c` → child `Account`; `OASP_FSC__Custodian__c` — confirm `Household_Organization__c` vs `FinServ__Household__c` |
| `Holding` | `FinServ__FinancialHolding__c (TBD)` \| OASP equivalent | Child of FA via `FinServ__FinancialAccount__c` (confirm); SF Tier A only ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)) |
| `FinancialAccountRole` | `FinServ__FinancialAccountRole__c` | FSC license required in sandbox |
| `PlanningOverview` | `Planning_Overview__c` | eMoney sync; likely child Account; NW insurance/home TBD fields — §4.1 |
| `FinancialGoal` | `Financial_Goal__c` | Child of Account |
| `ExpenseLineItem` | `Expense_Item__c` |  |
| `LinkedExternalAccount` | `Linked_Account__c` | Incl. `Relink_Url__c (TBD)` — §4.5 |
| `TeamMember` | `User` + `AccountTeamMember` | On **parent** Account; `Mobile_Client_Facing__c` / `Mobile_Scheduling_Enabled__c` — §7.1 |
| `Alert` | Virtual compute (preferred) OR `Client_Alert__c` | Virtual for Must types ([ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model)) |
| `InsightArticle` | External insights feed (standardized doc) | This delivery — [feed.md](/05-specs/06-insights/05-contracts/feed/); not SF `Insight__c` |

### 13.2 Orion Connect (reference — gap analysis only)

> Not called by middleware. Maps Orion objects → expected SF fields when auditing with Callaway.

Orion hierarchy: `Household` → `Registration` → `Account` → `Asset` → `Product`

Observed SF mapping:

| Orion object | Salesforce (observed) | Middleware entity |
|---|---|---|
| — | `Account` (parent) | `ClientAccount` |
| Household | `Account` (Client Entity RT + OASP fields) | `Household` |
| Custodian | `OASP_FSC__Custodian__c` | `Custodian` |
| Account + Registration | `FinServ__FinancialAccount__c` (OASP) | `FinancialAccount` |
| Asset + Product | `FinServ__FinancialHolding__c` (if synced) | `Holding` |
| Reporting/Scope | `<OrionPkgPerformance>` / JSON (if synced) | `PerformanceDataPoint` |

| Prototype need | Expected in SF? | If missing |
|---|---|---|
| Child household Accounts under parent | ✓ observed | — |
| Financial account list | ✓ partial | Field audit |
| Holdings | SF Tier A required ([ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)); often absent in sandbox | Empty list / `unavailable` — client owns hydration |
| Allocation donut (portfolio) | SF Orion/OASP rollups | `portfolio_orion` scope; unavailable if missing |
| Allocation donut (planning) | SF eMoney allocation facts + Orion AUM inputs | `planning_combined` scope; never marry taxonomies |

Field audit (Callaway): Confirm parent/child record types and which objects lookup to parent vs child Account. `ParentId` usage is settled — Client Entity → parent only ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)).

Gap analysis (Neopix): Prototype → SF gap spreadsheet per **child** household Account.

---

### 13.3 Identity provider (implementation: Auth0)

> Canonical model uses IdP-neutral names (`idp_subject`, `IdP OIDC *` sources on `ClientUser`). This table maps to Auth0 — the chosen V1 provider. Middleware implements an IdP adapter; mobile uses OIDC (authorization code + PKCE). JWT validation uses standard `id_token` claims (`sub`, `iss`, `aud`, `email`).

| Canonical field / source | Auth0 (this delivery) |
|---|---|
| `ClientUser.idp_subject` | `id_token.sub` / `User.id` |
| `ClientUser` portal role | Derived in middleware: `client` if `sub` maps to invited `ClientUser`; `admin` if Auth0 admin group / `onepoint_portal_role=admin` ([auth0.md §6](/04-integrations/auth0/#6-claims--role-model)) |
| `ClientUser.status` | Portal status from SF write-back / MW — not raw Auth0 `User.status` alone |
| `mfa_enrolled` (optional read) | Auth0 factors if present; **does not gate** login this delivery ([ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile)) |
| `ClientInvite.idp_subject` | `User.id` after create |
| `ClientInvite.idp_invite_ref` | `idp_subject` + invite-sent timestamp. No Auth0 invitation or activation transaction is created at invite time ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)) |
| `AdminImpersonationSession.admin_idp_subject` | Admin `id_token.sub` (impersonation authorized in middleware — not an Auth0 act-as claim) |
| SF write-back | `Account.Okta_User_Id__c` → `ClientUser.idp_subject` (no separate `IdP_Subject__c`) |
| Provisioning (`POST /invites`) | Auth0 Users API — **create only, no mail**. Auth0's own activation / welcome / reset notifications stay off for the client connection; Salesforce sends both client-facing messages ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)) |
| Set-password ticket | Minted at **redemption** (`POST /links/redeem`), never at invite time ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). What Salesforce merges is the middleware token (§1.5), which carries no provider material |

---

## 14. Resolved modeling decisions & remaining TBD fields

Modeling questions are tracked as ADRs in [constitution.md](/01-constitution/constitution/). Key items:

| Topic | ADR |
|---|---|
| Client Entity / household hierarchy | [ADR-027](/01-constitution/constitution/#adr-027--salesforce-client-entity-mapping) — build fallback in place |
| Holdings source & schema | Accepted SF Tier A — [ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source), [ADR-037](/01-constitution/constitution/#adr-037--holdings-storage-schema); field API names TBD with OnePoint |
| Householding / privacy | [ADR-026](/01-constitution/constitution/#adr-026--householding-and-account-privacy) — build fallback household-wide |
| Multi-household switcher | Accepted Won't — [ADR-035](/01-constitution/constitution/#adr-035--multi-household-switcher) |
| Alert persistence / advisor-authored tasks | [ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model) |
| Net worth formula | Accepted — [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation) |
| Dual allocation taxonomies (never marry) | Accepted — [ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) |
| Under-mgmt vs held-away filter | [ADR-011](/01-constitution/constitution/#adr-011--orion-wins-on-duplicate-account-numbers) |
| Insurance cash value / liabilities objects | map into NW per ADR-038; `Planning_Overview__c.Insurance_Cash_Value__c (TBD)` — §4.1 |
| Real estate / Zillow home value | Accepted — [ADR-043](/01-constitution/constitution/#adr-043--real-estate--zillow-home-value); `Home_Real_Estate_Value__c (TBD)` — §4.1 |
| Expense edit write-back | Accepted Won't — [ADR-039](/01-constitution/constitution/#adr-039--client-expense-edit-path) |
| Manual held-away / nickname write-back | Accepted Won't — [ADR-041](/01-constitution/constitution/#adr-041--manual-held-away-account-entry), [ADR-042](/01-constitution/constitution/#adr-042--account-nickname-write-back) |
| Document vault | Accepted eMoney Vault — [ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path) |
| `last_login_at` SF field name | Callaway field audit — `Account.Last_Mobile_Login__c (TBD)` |
| `liquidity_needs` SF field | Callaway field audit — Must on **C-06**; omit until confirmed |
| `Linked_Account__c.Relink_Url__c` | Callaway field audit — **PL-09** |
| Team `Mobile_Client_Facing__c` / `Mobile_Scheduling_Enabled__c` | Callaway deploy — synthetic filter OK until ready |
| Insights feed | Accepted — [ADR-017](/01-constitution/constitution/#adr-017--insights-v1--rsswebsite-feed) |
| Client since display | Person Account `CreatedDate` (**C-05**); parent `FinServ__RelationshipStartDate__c` remains firm relationship date on `ClientAccount` |

Do not duplicate open questions here — update the constitution when resolved. Operational blockers: [integrations/status.md](/04-integrations/status/).
