---
title: "E03 Configuration — Salesforce Work Package"
---

> Purpose: Domain Salesforce build pack for configurable options, firm/book/household objects, and advisor/admin LWCs (including client-view preview).  
> Global integration: [salesforce.md](/04-integrations/salesforce/)  
> Owner: Callaway · Consumers: Middleware, advisors, admins  
> Required before: live flag toggle + preview demos  
> Behaviour: [../02-specify.md](/05-specs/03-configuration/02-specify/) · API: [openapi.yaml](/05-specs/03-configuration/05-contracts/openapi/) · Resolution: [resolution.md](/05-specs/03-configuration/05-contracts/resolution/) · Overview: [../01-overview.md](/05-specs/03-configuration/01-overview/)

This file implements the global Salesforce contract for **Configuration**. It does not redefine that global. Invite-to-portal actions remain under [02-users Salesforce pack](/05-specs/02-users/05-contracts/salesforce/).

---

## 1. Purpose

Callaway owns the configurable-option layers and, since [ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce)
(Accepted 2026-08-27), the **merge itself**. This pack specifies the objects that hold firm policy,
book defaults and household overrides; the LWCs advisors and admins use to edit them; and the
resolved `enabledFeatures` list Salesforce publishes per household.

Middleware does not read these objects. It consumes the resolved list and applies the platform mask
over it — the algorithm is in [resolution.md](/05-specs/03-configuration/05-contracts/resolution/), and §2.3 there is normative on the wire
shape, on absence meaning *off*, and on the label → key mapping this pack must publish.

---

## 2. Objects

| API name | Purpose | Stories |
|---|---|---|
| `Firm_Feature_Policy__c` | Firm-mandatory keys | CFG-03 |
| `Advisor_Book_Feature_Defaults__c` | Defaults by primary advisor | CFG-03 |
| `Mobile_Feature_Flags__c` | Per-household overrides (lookup → Orion child Account) | CFG-02, CFG-04 |

Field-level maps: [data-model.md §2](/03-data/data-model/).

### 2.1 `Mobile_Feature_Flags__c` (household) — catalog columns

| SF field | Effective key |
|---|---|
| `Portfolio_Enabled__c` | `portfolio_enabled` |
| `Portfolio_Provider__c` | `portfolio_provider` |
| `Portfolio_YTD_Realized_GL__c` | `portfolio_ytd_realized_gl` |
| (TBD — proposed `Portfolio_Performance_Chart__c`; confirm with Callaway) | `portfolio_performance_chart` — **defaults `true`**; the field must be created with a default of checked, and an absent field resolves the key **on**, not off |
| `Planning_Enabled__c` | `planning_enabled` |
| `Planning_Overview__c` | `planning_overview` |
| `Planning_Expenses__c` | `planning_expenses` |
| `Planning_Goals__c` | `planning_goals` |
| `Planning_Linked_Accounts__c` | `planning_linked_accounts` |
| `Planning_Monte_Carlo__c` | `planning_monte_carlo` |
| `Documents_Enabled__c` | `documents_enabled` |
| `Documents_Upload__c` | `documents_upload` |
| `Documents_DocuSign__c` | `documents_docusign` (default false until DOC-08) |
| `Insights_Enabled__c` | `insights_enabled` |
| `Team_Enabled__c` | `team_enabled` |
| `Team_Scheduling__c` | `team_scheduling` |
| `Profile_Enabled__c` | `profile_enabled` |

Audit: `LastModifiedById`, `LastModifiedDate`; optional `Updated_By_Role__c` (`advisor` \| `administrator`).

---

## 3. LWC / admin surfaces

| Surface | Role | Story |
|---|---|---|
| Per-client options | Advisor (book) | CFG-02 |
| Client-view preview (iframe → Neopix web `previewUrl`) | Advisor | CFG-02 · [ADR-047](/01-constitution/constitution/#adr-047--advisor-preview-requires-a-web-deliverable-client-surface) |
| Firm-mandatory editor | Admin | CFG-03 |
| Book defaults editor | Admin | CFG-03 |
| Bulk book toggle | Admin | CFG-03 |
| Reset households to new advisor defaults | Admin | CFG-03 |

UX rules: lock/hide firm-mandatory and platform-disabled controls; show clear labels for V2 keys that are not yet releasable.

### 3.1 Preview — what the LWC sends

`POST /api/v1/config/preview-session` with **two Account Ids and the actor**, both of which the LWC
already holds from the record page:

| Field | Level | Feeds |
|---|---|---|
| `sfPersonAccountId` | Person Account | the key the household is projected from when no client row exists. **Not** whose name is shown — a preview carries no person |
| `sfHouseholdAccountId` | Orion child household | `configuration` — the feature flags |
| `actorSfUserId` | — | ~~book check and audit~~ *Proposed (ADR-070), on acceptance replaced by:* audit — who opened the preview. Required; authorises nothing (§4) |

~~Middleware verifies the two are related and in the actor's book before issuing a session~~
*Proposed (ADR-070), on acceptance replaced by:*
Middleware verifies the two Account Ids are related to one another before issuing a session
([ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite)).
It does **not** check the actor against the household's advisory team — Salesforce decides who may
preview (§4, [ADR-070](/01-constitution/constitution/#adr-070--preview-eligibility-is-decided-in-salesforce), Proposed).

**The parent Account Id is not asked for**, though the team is keyed on it. Middleware already reads
the client graph, which carries the parent, so requesting it would be a field the contract asks for
and ignores.

**Preview is available before anyone in the household has been invited.** The LWC does not need to
check whether the client exists in the app — the same call works either way.

**What the advisor sees is the household, not the person:** its display name and the effective flags.
A household holding two Person Accounts previews identically whichever one is named, because the
session carries no person at all. Send the primary; there is nothing to choose between.

**The client record may exist before an invitation is sent.** A previewed household carries a
`ClientUser` with no identity and no invitation, at `Mobile_Status__c` = **`not_invited`** — the value
already in the contract, so no picklist change is needed. It reads as neither active nor a pending
invite. Both *previewed* and *never touched* carry `not_invited`; **confirm with Callaway that they
do not need to tell those apart** in a queue view.

The first call for a household is slower than later ones: it reads Salesforce for all three levels.
Later calls refresh. The LWC should show progress rather than assume it is instant.

---

## 4. Permission sets

| Set | Who | Grants |
|---|---|---|
| `Mobile_Feature_Advisor` | Advisors | Edit `Mobile_Feature_Flags__c` for eligible households; ~~open preview~~ *(removed on acceptance of ADR-070 — preview follows the "Invite Client to App" component, below)* |
| `Mobile_Feature_Admin` | Firm admins | Firm policy, book defaults, bulk, reset-on-transfer |

~~Eligibility for advisor edit/preview: the acting user is on the household's **resolved advisory team** — the owner of the family's Related Division, or an active direct member of the Public Group matching that Division's name. Callaway resolves it and `/mobile/v1/team` returns it; middleware runs no advisor query of its own ([E05 contract](/05-specs/05-my-team/05-contracts/salesforce/), [ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)).~~ *Proposed (ADR-070), on acceptance replaced by the two paragraphs below — preview and flag editing get separate rules.*

**Eligibility to preview** ([ADR-070](/01-constitution/constitution/#adr-070--preview-eligibility-is-decided-in-salesforce), Proposed): any user with access to the **"Invite Client to App"** component may open the preview for that household, **whether or not they are on its advisory team**. Salesforce enforces it — by showing the preview action only to those users — and middleware does not re-check it. The component's API name and the permission behind it are `(TBD)`: presumed `Mobile_Invite_Client` ([02-users §1](/05-specs/02-users/05-contracts/salesforce/)), to be confirmed by Callaway. If the preview action sits outside that component, wherever it sits must apply the same rule.

> **What this costs.** The service credential proves the org, not the user, so middleware can no longer stop a holder of the service key from previewing any household. The ceiling on *which users* can preview is this permission; middleware still bounds *what a session can see* (one household, read-only, short TTL) and refuses a request whose person and household are unrelated.

> **Superseded for preview — 2026-10-21, pending ADR-070.** Until then, preview eligibility was: the acting user is on the household's **resolved advisory team**, checked by middleware against the team `/mobile/v1/team` returns ([ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid) clause 4). Callaway reported that a user who sets a team they are not part of on a household could then not preview it, while invites — which carry no such check in middleware — still let them invite the client. The rule stands until ADR-070 is Accepted.

**Eligibility to edit household flags** is unchanged: the acting user is on the household's **resolved advisory team** — the owner of the family's Related Division, or an active direct member of the Public Group matching that Division's name. Callaway resolves it and enforces it in the LWC; middleware does not see flag edits being made ([E05 contract](/05-specs/05-my-team/05-contracts/salesforce/), [ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)).

> **This replaces "Account Team / Owner".** That phrasing deferred to the invite rule in [02-users](/05-specs/02-users/05-contracts/salesforce/), which names `AccountTeamMember` and `Account.OwnerId` — neither of which any Callaway document, workshop note or message has ever mentioned, and the E05 pack records `AccountTeamMember` as superseded for this org. A preview gate judged on an unverified mechanism refuses advisors who are on the team and admits nobody who is not, which is the wrong failure in both directions.

> **Open with Callaway:** `isPrimary` is marked optional on the team payload. Middleware reads it as absent-is-false, so a household whose payload omits it has no primary advisor. Under the advisory-team rule that also left no one eligible to preview; under ADR-070 it affects only the team shown to the client.

---

## 5. Sync expectations

| Topic | Rule |
|---|---|
| Direction | SF → middleware, as the **resolved** `enabledFeatures` list per household ([resolution.md §2.3](/05-specs/03-configuration/05-contracts/resolution/)) — not raw per-object option values |
| Cadence | With identity/flags sync batch; `dataAsOf` on `/config` |
| Writes from mobile | None for feature flags |

---

## 6. Test data (sandbox)

| Scenario | Purpose |
|---|---|
| Household A — portfolio on | CFG-01 visible tab |
| Same household — advisor turns portfolio off | Tab hidden after refresh |
| Firm-mandatory key on | Advisor cannot disable |
| New household under advisor with book defaults | Defaults copied |
| Bulk toggle book | All households updated |
| Transfer with overrides | Overrides preserved until admin reset |
| Preview for Household A | Matches client flags |

---

## 7. Done when

- [ ] Objects + fields deployed to sandbox  
- [ ] Advisor + admin LWCs usable (CFG-02 / CFG-03)
- [ ] Preview iframe loads Neopix **web** `previewUrl` (not native app) — [ADR-047](/01-constitution/constitution/#adr-047--advisor-preview-requires-a-web-deliverable-client-surface)
- [ ] Preview URL + service auth agreed with middleware
- [ ] Permission sets documented and assigned in sandbox  
- [ ] Sample data covers §6 scenarios  
- [ ] `sf_effective` published per household as `enabledFeatures` — firm-mandatory ∩ book defaults ∩ household overrides, merged in Apex ([resolution.md §2.1](/05-specs/03-configuration/05-contracts/resolution/))  
- [ ] Apex tests cover mandatory-on, book-off-beats-household-on, absent household row, sub-flag gating  
- [ ] Firm or book edits mark every affected household dirty — middleware cannot infer the fan-out of a book-level change  
- [ ] **Label → catalogue-key mapping published and version-controlled**; a picklist rename is a breaking change to it, not an edit  
- [ ] A carrier agreed for `portfolio_provider` — `enabledFeatures` cannot express a three-valued setting  
