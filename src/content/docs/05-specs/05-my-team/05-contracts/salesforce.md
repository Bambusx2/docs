---
title: "E05 Your Team — Salesforce Work Package"
---

> Global integration: [salesforce.md](/04-integrations/salesforce/)  
> Owner: Callaway · Consumers: Middleware, mobile  
> Required before: live team demo (fixtures OK until Done)  
> Behaviour: [../02-specify.md](/05-specs/05-my-team/02-specify/) · API: [openapi.yaml](/05-specs/05-my-team/05-contracts/openapi/) · Scheduling: [scheduling.md](/05-specs/05-my-team/05-contracts/scheduling/) — **V2**

---

## 1. Purpose

Expose the household’s **client-facing** advisory team from Salesforce so middleware can serve `GET /api/v1/team` and `home.team_preview` without inventing members.

Scheduling is **V2** — the calendar provider is not finalised ([scheduling.md](/05-specs/05-my-team/05-contracts/scheduling/)). Nothing in this pack depends on it.

---

## 2. Objects & fields

### 2.1 Account Team (standard) + custom fields

> **Superseded by Callaway's advisor-location plan.** Membership does **not** come from
> `AccountTeamMember`. It resolves through the Account's **Related Division** and the Public Group
> whose name matches it:
>
> | Role | How it is found |
> |---|---|
> | **Primary advisor** | Owner of `Account.Related_Division__c` — `Related_Division__r.OwnerId`, and only when that User is active |
> | **Advisor** | Other **active** Users who are **direct** members of the Public Group whose `Name` matches `Division__c.Name` |
>
> Nested Public Groups (ids starting `00G`) are **not** followed — Users (`005`) only. Inactive Users
> are always skipped. `Related_Division__c` blank → empty team, not an error.
>
> **Do not use `Primary_Advisor_Relationship__c` or `Secondary_Advisor_Relationship__c`**, which
> Callaway rules out explicitly.
>
> Which Account carries the Division: the **family** (Household record type). From a Person Account,
> resolve via `Primary_Account__pc`; from a Client Entity, via `ParentId`
> ([data-model §0.1](/03-data/data-model/)). Person and Client Entity records often inherit
> `Related_Division__c`, so a populated value can be used directly without resolving upward.
>
> **This is Callaway's to execute, not ours.** The rules are org-shaped — group membership, name
> matching, nesting, active-user filtering — so they live in the Apex behind
> `/services/apexrest/mobile/v1/team`. Middleware consumes the resolved list and does not run these
> queries itself; the fields below describe what comes back, not how it is found.

The field set below is what the resource returns per member.

| Field | Type | Required for UX | Notes |
|---|---|:---:|---|
| `UserId` | Lookup(User) | Yes | Advisor/staff user |
| `TeamMemberRole` | Picklist / text | Yes | Displayed as `role` |
| `Is_Primary__c` | Checkbox | Yes* | Lead advisor; *synthetic primary OK until deployed |
| `Sort_Order__c` | Number | Yes* | Home preview first 3; *synthetic sort OK until deployed |
| `Role_Type__c` | Picklist | Yes† | `advisor`, `associate`, `cpa`, `estate`, `operations`, `other` |
| `Mobile_Client_Facing__c` | Checkbox | Yes† | Explicit include for mobile; default true for known client-facing roles |
| `Mobile_Scheduling_Enabled__c` | Checkbox | **V2** | Member-level gate for Schedule affordance, with MT-03 |

\*If custom fields are not yet in sandbox, middleware applies: primary = first by role heuristic or Account Owner match; `sort_order` = index after primary-first + name sort. Document the synthetic rules in ops notes until fields ship.

†**At least one of the two must be supplied.** Both feed the §3 filter, so neither is optional in practice. Without one, the only discriminator left is free-text `TeamMemberRole` against an allow-list, which admits back-office staff the first time a label is typed differently — `Role_Type__c` is preferred because a closed picklist cannot drift. Until one ships, a team that cannot be filtered returns **empty**, never unfiltered.

### 2.2 User fields (read)

| Field | Maps to | Required for UX |
|---|---|:---:|
| `Id` | `sf_user_id` | Yes |
| `FirstName` / `LastName` / `Name` | names / `display_name` | Yes — split names needed for initials + surname sort |
| `Email` | `email` | Yes — visible cards |
| `Phone` | `phone` | No — hide call affordance when absent |
| `FullPhotoUrl` / `SmallPhotoUrl` | `photo_url` | No — initials fallback (**NFR-03**) |
| `IsActive` | — | Applied upstream — see note |

**`IsActive` is enforced in the resource, not carried on the wire** (Callaway, 2026-08-11), so §3
condition 1 is satisfied before the payload arrives and `is_active` is not projected. A departed
advisor therefore leaves by **disappearing from the response** — the projection reads absence as
removal, which holds only while the upstream filter does.

### 2.3 Feature flags (household)

On `Mobile_Feature_Flags__c` (configuration pack):

| Flag | Behaviour |
|---|---|
| `Team_Enabled__c` → `team_enabled` | More → Your Team + Home preview |
| `Team_Scheduling__c` → `team_scheduling` | Schedule affordances — **V2**, platform-false this delivery |

---

## 3. Client-facing filter

A member is returned only when **all** are true:

| # | Condition | Enforced where |
|---|---|:---|
| 1 | `User.IsActive` = true | **Salesforce** — applied in the resource (§2.2) |
| 2 | Email present | Middleware |
| 3 | Not operations: `Role_Type__c` ≠ `operations` **and** (`Mobile_Client_Facing__c` is true OR role is in firm allow-list) | Middleware — **blocked**, neither field is supplied yet |
| 4 | Linked to the authenticated client’s parent Account | Middleware |

Operations / back-office staff never appear on mobile.

Condition 3 decides whether the screen renders at all. Measured 2026-08-11: two households returned
**4** and **18** members, each carrying only `userId`, `name`, `email`, `phone` and `isPrimary` — so
both render **empty** per the † rule in §2.1.

---

## 4. Sync expectations

| Topic | Rule |
|---|---|
| Direction | SF → middleware (read); no Account Team writes from mobile |
| Cadence | Same SF sync batch as identity/flags; `data_as_of` on team responses |
| Photo URLs | May require session or public CDN; mobile treats failure as initials (**NFR-03**) |
| Multi-member households | Team is on **parent** Account — both spouses see the same team list |

---

## 5. Test data (sandbox)

| Record | Purpose |
|---|---|
| Household A — 3+ client-facing members, one primary, phones on ≥1 | MT-01 / MT-02 happy |
| Household B — empty Account Team | Empty state; Home section hidden |
| User with `Role_Type__c` = operations | Must **not** appear |

---

## 6. Done when

- [ ] `Is_Primary__c`, `Sort_Order__c` deployed **or** synthetic sort signed off  
- [ ] Client-facing filter rules documented and sample data matches  
- [ ] `Team_Enabled__c` togglable on test households  
- [ ] Middleware can read Account Team for sandbox Account Ids used in demo  
