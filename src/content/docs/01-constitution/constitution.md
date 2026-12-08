---
title: "OnePoint Product Constitution"
---

> Purpose: Single record of product and technical decisions (ADR). Update this file when a decision is proposed, accepted, or superseded.  
> Bundle: [README.md](/readme/) · [READY.md](/ready/) · [AGENTS.md](/agents/) · Product: [prd.md](/product/prd/)  
> Systems architecture: [architecture.md](/02-architecture/architecture/) · Behaviour: [05-specs/*/02-specify.md](/05-specs/readme/) · Delivery: [05-specs/README.md](/05-specs/readme/) · Integrations: [04-integrations/](/04-integrations/readme/) · Tracker: [status.md](/04-integrations/status/)

Last updated: October 21, 2026

---



## How to use

1. New decision — add an ADR with status **Proposed**; assign owner and tags.
2. Agreed — set status **Accepted**, add date, move summary to architecture or specs if needed.
3. Reversed — set status **Superseded**; link to replacement ADR.
4. Do not duplicate open decisions in `architecture.md` or `data-model.md` — link here instead.



### ADR template

```markdown
### ADR-NNN — Title

| | |
|---|---|
| Status | Proposed \| Accepted \| Superseded |
| Date | YYYY-MM-DD |
| Owners | Company |
| Tags | e.g. data, ux, security |

Context — What problem or constraint?

Decision — What we chose (or pending options).

Consequences — What follows; links to specs / architecture.
```



### Document precedence


| Priority | Source                                                  | Role                                                 |
| -------- | ------------------------------------------------------- | ---------------------------------------------------- |
| 1        | This constitution (**Accepted** ADRs)                   | Decisions — **win** on decision conflicts            |
| 2        | [AGENTS.md](/agents/) hard constraints              | Non-negotiables for humans and agents                |
| 3        | [04-integrations/](/04-integrations/readme/) normative specs | How systems connect                                  |
| 4        | `05-specs/*/02-specify.md`                              | Behaviour — **wins** on UI / acceptance conflicts    |
| 5        | Workshop notes / research (external resources)          | **Source trail only** — never override Accepted ADRs |


Workshop notes inform history; they are not binding after discovery lock.

---



## ADR index


| ID                                                                             | Title                                                     | Status     |
| ------------------------------------------------------------------------------ | --------------------------------------------------------- | ---------- |
| [ADR-001](#adr-001--middleware-as-the-only-mobile-data-plane)                  | Middleware as the only mobile data plane                  | Accepted   |
| [ADR-002](#adr-002--salesforce-tier-a-default-source)                          | Salesforce Tier A default source                          | Accepted · amended |
| [ADR-003](#adr-003--no-orion-connect-api-in-neopix-scope)                      | No Orion Connect API in Neopix scope                      | Superseded |
| [ADR-004](#adr-004--daily-data-cadence-and-data-as-of)                         | Daily data cadence and "data as of"                       | Accepted   |
| [ADR-005](#adr-005--platform-feature-flags-vs-salesforce-configurable-options) | Platform flags vs SF configurable options                 | Accepted   |
| [ADR-006](#adr-006--all-advisor-and-admin-configuration-in-salesforce)         | All advisor/admin configuration in Salesforce             | Accepted   |
| [ADR-007](#adr-007--okta-invite-via-middleware)                                | Okta invite via middleware                                | Superseded |
| [ADR-008](#adr-008--middleware-on-onepoint-azure)                              | Middleware on OnePoint Azure                              | Accepted   |
| [ADR-009](#adr-009--portfolio-orion-only-planning-emoney-only)                 | Portfolio Orion-only; Planning eMoney-only                | Accepted   |
| [ADR-010](#adr-010--dual-allocation-scopes)                                    | Dual allocation scopes (never merge taxonomies)           | Accepted   |
| [ADR-011](#adr-011--orion-wins-on-duplicate-account-numbers)                   | Orion wins on duplicate account numbers                   | Accepted   |
| [ADR-012](#adr-012--no-emoney-gauge-embeds)                                    | No eMoney gauge embeds                                    | Accepted   |
| [ADR-013](#adr-013--roles-and-surfaces)                                        | Roles and surfaces                                        | Accepted   |
| [ADR-014](#adr-014--feature-configuration-hierarchy)                           | Feature configuration hierarchy                           | Accepted   |
| [ADR-015](#adr-015--home-as-neutral-summary-hub)                               | Home as neutral summary hub                               | Accepted   |
| [ADR-016](#adr-016--v1-action-required--concrete-items-only)                    | V1 Action Required — concrete items only                  | Accepted · amended |
| [ADR-017](#adr-017--insights-v1--rsswebsite-feed)                              | Insights V1 — RSS/website feed                            | Accepted   |
| [ADR-018](#adr-018--effective-feature-flag-resolution)                         | Effective feature-flag resolution                         | Superseded |
| [ADR-019](#adr-019--holdings-not-in-salesforce-today)                          | Holdings not in Salesforce today                          | Superseded |
| [ADR-020](#adr-020--emoney-contract-signed-tier-b-candidate)                   | eMoney contract signed (Tier B candidate)                 | Accepted   |
| [ADR-021](#adr-021--phase-1-target-and-milestones)                             | Phase 1 target and milestones                             | Accepted   |
| [ADR-022](#adr-022--phase-1-explicit-exclusions)                               | Phase 1 explicit exclusions                               | Accepted   |
| [ADR-023](#adr-023--neopix-sow-vs-client-integration-boundary)                 | Neopix SOW vs client integration boundary                 | Accepted   |
| [ADR-024](#adr-024--holdings--orion-performance-source)                                    | Holdings / Orion performance source                       | Accepted · amended |
| [ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow)                           | Tier B and Tier C in Neopix SOW                           | Accepted · amended |
| [ADR-026](#adr-026--householding-and-account-privacy)                          | Householding and account privacy                          | Accepted   |
| [ADR-027](#adr-027--salesforce-client-entity-mapping)                          | Salesforce Client Entity mapping                          | Accepted   |
| [ADR-028](#adr-028--firm-mandatory--toggle-policy)                       | Firm-mandatory / toggle policy                            | Accepted   |
| [ADR-029](#adr-029--home-without-emoney)                                       | Home without eMoney                                       | Accepted   |
| [ADR-030](#adr-030--document-vault-api-path)                                   | Document vault API path                                   | Accepted   |
| [ADR-031](#adr-031--biometric-unlock)                                          | Biometric unlock                                          | Accepted   |
| [ADR-032](#adr-032--push-notifications-scope)                                  | Push notifications scope                                  | Accepted   |
| [ADR-033](#adr-033--ytd-realized-gainloss-card)                                | YTD realized gain/loss card                               | Accepted   |
| [ADR-034](#adr-034--calendly-depth-in-v1)                                      | Calendly depth in V1                                      | Superseded |
| [ADR-035](#adr-035--multi-household-switcher)                                  | Multi-household switcher                                  | Accepted   |
| [ADR-036](#adr-036--alert-persistence-model)                                   | Alert persistence model                                   | Accepted   |
| [ADR-037](#adr-037--holdings-storage-schema)                                   | Holdings storage schema                                   | Accepted   |
| [ADR-038](#adr-038--net-worth-calculation)                                     | Net worth calculation                                     | Accepted   |
| [ADR-039](#adr-039--client-expense-edit-path)                                  | Client expense edit path                                  | Accepted   |
| [ADR-040](#adr-040--institution-first-emoney-linking)                          | Institution-first eMoney linking                          | Accepted   |
| [ADR-041](#adr-041--manual-held-away-account-entry)                            | Manual held-away account entry                            | Accepted   |
| [ADR-042](#adr-042--account-nickname-write-back)                               | Account nickname write-back                               | Accepted   |
| [ADR-043](#adr-043--real-estate--zillow-home-value)                             | Real estate / Zillow home value                           | Accepted   |
| [ADR-044](#adr-044--orion-portal-parity-for-v1-portfolio)                          | Orion portal parity for V1 Portfolio                      | Accepted · amended |
| [ADR-045](#adr-045--nav-shell-v1-vs-v2-3-vs-4-tabs)                                        | Nav shell V1 vs V2 (3 vs 4 tabs)                          | Accepted   |
| [ADR-046](#adr-046--mfa-off-for-this-delivery-client-mobile)                                 | MFA off for this delivery (client mobile)                 | Accepted   |
| [ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface)               | Advisor preview requires a web-deliverable client surface | Accepted   |
| [ADR-048](#adr-048--invitation-and-system-email-delivered-by-salesforce)       | Invitation and system email delivered by Salesforce       | Accepted   |
| [ADR-049](#adr-049--feature-flag-resolution-moves-to-salesforce)               | Feature-flag resolution moves to Salesforce               | Accepted   |
| [ADR-050](#adr-050--identifying-client-fields-removed-from-the-mobile-surface) | Identifying client fields removed from the mobile surface | Accepted   |
| [ADR-051](#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue)       | Profile-edit review as a Salesforce Task in a Queue        | Proposed   |
| [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) | Invitation link is an opaque token exchanged at click time | Accepted   |
| [ADR-053](#adr-053--the-invite-call-is-synchronous)                            | The invite call is synchronous                            | Accepted   |
| [ADR-054](#adr-054--the-identity-graph-is-projected-after-the-invite)          | The identity graph is projected after the invite          | Accepted   |
| [ADR-055](#adr-055--auth0-is-the-client-identity-provider)                     | Auth0 is the client identity provider                     | Accepted   |
| [ADR-056](#adr-056--scheduling-moves-to-v2)                                    | Scheduling moves to V2                                    | Accepted   |
| [ADR-057](#adr-057--salesforce-sync-by-change-log)                             | Salesforce sync by change log                             | Accepted   |
| [ADR-058](#adr-058--preview-projects-the-household-before-the-invite)          | Preview projects the household before the invite          | Accepted   |
| [ADR-059](#adr-059--account-numbers-are-masked-to-three-digits)                | Account numbers are masked to three digits                | Accepted   |
| [ADR-060](#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) | Net worth is composed from the figures the resource returns | Proposed   |
| [ADR-061](#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)    | Orion / eMoney de-duplication — Salesforce marks, middleware excludes | Proposed   |
| [ADR-062](#adr-062--egnyte-is-the-document-vault)                              | Egnyte is the document vault                              | Proposed   |
| [ADR-063](#adr-063--the-person--household-link-is-primary_account__pc-not-parentid) | The person → household link is `Primary_Account__pc`, not `ParentId` | Accepted   |
| [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data)       | Orion API supplements Salesforce for portfolio data       | Accepted   |
| [ADR-071](#adr-071--net-worth-is-calculated-in-salesforce)                     | Net worth is calculated in Salesforce                     | Proposed   |
| [ADR-070](#adr-070--preview-eligibility-is-decided-in-salesforce)              | Preview eligibility is decided in Salesforce              | Proposed   |
| [ADR-072](#adr-072--emoney-linking-runs-in-emoneys-ui-components)              | eMoney linking runs in eMoney's UI Components             | Proposed   |


 ADR-003 **superseded 2026-08-25** by [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data): holdings and account performance are pulled from the Orion API on a daily schedule, Salesforce carries the rest, and Orion is never called on the request path. **Tier C in via change order; Tier B still out** ([ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow)).  
 ADR-041: manual account is **Won't** for this delivery ([PL-12](/05-specs/08-planning/02-specify/#pl-12--add-manual-account)); Phase 2 if write-back is proven.

---



## Accepted decisions

> ADR-001 … ADR-046 are Accepted as of discovery lock 2026-07-17 (ADR-019 Superseded, ADR-007 Superseded 2026-08-21). Bodies are in numeric order. Post-lock: ADR-047, ADR-050, ADR-048, ADR-049, ADR-052, ADR-053, ADR-054, ADR-055, ADR-056, ADR-057, ADR-058 and ADR-059 Accepted (ADR-049 supersedes the computation clause of ADR-018, 2026-08-27); **ADR-051, ADR-060, ADR-061 and ADR-062 Proposed** — check the Status row before building from anything above 046. **ADR-064 Accepted 2026-08-25** supersedes ADR-003 and amends ADR-002, ADR-024 and ADR-025 — the Orion API is in scope, in batch, through a change order; ADR-044 was untouched by it and P-08 / P-09 / P-10 remain Won't. **ADR-044 is separately amended 2026-09-11** by the client scope decision confirmed in the 2026-09-02 email — allocation is by category only, performance is household *and* account over YTD and Last Year only, and a flagged two-bar performance chart is added; P-08 / P-09 / P-10 are unaffected and stay Won't. That email was never posted to Slack and the Slack thread reads the other way — it is not a source for the decision. ADR-060 and ADR-061 reopen clauses of ADR-038 and ADR-011 against the Salesforce resource as actually built (26 Aug design revision); both carry a named blocker on Callaway and neither may be treated as decided until Accepted. ADR-062 replaces the vendor named in ADR-030 and likewise carries blockers on the client's own Egnyte domain settings; the E09 adapter is built and unit-tested against it, but nothing may ship under the eMoney Vault naming ADR-030 still carries. **ADR-071 Proposed 2026-10-21** would move the net-worth calculation to Salesforce: it supersedes ADR-060 whole and the "middleware computes" intent of ADR-038 — neither changes until it is Accepted.
> ADR-001 … ADR-046 are Accepted as of discovery lock 2026-07-17 (ADR-019 Superseded, ADR-007 Superseded 2026-08-21). Bodies are in numeric order. Post-lock: ADR-047, ADR-050, ADR-048, ADR-049, ADR-052, ADR-053, ADR-054, ADR-055, ADR-056, ADR-057, ADR-058 and ADR-059 Accepted (ADR-049 supersedes the computation clause of ADR-018, 2026-08-27); **ADR-051, ADR-060, ADR-061 and ADR-062 Proposed** — check the Status row before building from anything above 046. **ADR-064 Accepted 2026-08-25** supersedes ADR-003 and amends ADR-002, ADR-024 and ADR-025 — the Orion API is in scope, in batch, through a change order; ADR-044 was untouched by it and P-08 / P-09 / P-10 remain Won't. **ADR-044 is separately amended 2026-09-11** by the client scope decision confirmed in the 2026-09-02 email — allocation is by category only, performance is household *and* account over YTD and Last Year only, and a flagged two-bar performance chart is added; P-08 / P-09 / P-10 are unaffected and stay Won't. That email was never posted to Slack and the Slack thread reads the other way — it is not a source for the decision. ADR-060 and ADR-061 reopen clauses of ADR-038 and ADR-011 against the Salesforce resource as actually built (26 Aug design revision); both carry a named blocker on Callaway and neither may be treated as decided until Accepted. ADR-062 replaces the vendor named in ADR-030 and likewise carries blockers on the client's own Egnyte domain settings; the E09 adapter is built and unit-tested against it, but nothing may ship under the eMoney Vault naming ADR-030 still carries. **ADR-070 Proposed 2026-10-21** would supersede clause 4 of ADR-063: preview eligibility moves from the resolved advisory team, checked in middleware, to access to the "Invite Client to App" component, enforced in Salesforce. Clause 4 stands until ADR-070 is Accepted.



### ADR-001 — Middleware as the only mobile data plane


|            |                        |
| ---------- | ---------------------- |
| Status | Accepted               |
| Date | 2026-06-30             |
| Owners | Neopix                 |
| Tags | architecture, security |


Context — Direct mobile access to Salesforce, Orion, or eMoney increases attack surface and couples releases to upstream APIs.

Decision — The React Native app calls **only** the middleware REST API. Middleware owns auth, caching, aggregation, and upstream integration.

Consequences — See [architecture.md](/02-architecture/architecture/) §2–3. No Orion credentials in the mobile app. Share middleware storage/cache plan with OnePoint for security review.

---



### ADR-002 — Salesforce Tier A default source


|            |                            |
| ---------- | -------------------------- |
| Status | Accepted · **amended**      |
| Date | 2026-06-30 · amended 2026-08-25 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | data, salesforce           |


Context — Workshop 4 aligned on SF as system of record for mobile-visible CRM and Orion summary data.

Decision — Middleware ingests via **scheduled Salesforce REST sync** → local cache. Tier A covers identity, accounts, balances, team, feature flags, invite metadata.

Consequences — [architecture.md](/02-architecture/architecture/) §2 (Tier A). Exceptions require a separate ADR (ADR-019, ADR-024, ADR-025).

**Amended 2026-08-25 by [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data).** Salesforce is no longer the default source for **portfolio holdings and account performance** — those arrive on a scheduled pull from the Orion API. Everything else in Tier A is unchanged, and Salesforce remains authoritative for identity, households, feature flags, profile and team. The precedence rule where the two sources disagree is written from the shadow-ingest comparison, not assumed.

---



### ADR-003 — No Orion Connect API in Neopix scope


|            |                  |
| ---------- | ---------------- |
| Status | **Superseded**   |
| Date | 2026-06-30 · superseded 2026-08-25 |
| Owners | Neopix, OnePoint |
| Tags | scope, orion     |


Context — Orion Connect API integration is outside Neopix middleware runtime for this delivery.

Decision — Neopix middleware **does not** call Orion Connect API at request time. For this delivery, Orion data reaches mobile via Salesforce Tier A only ([ADR-024](#adr-024--holdings--orion-performance-source), [ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow)). A staged Orion feed into Neopix requires a change order or superseding ADR.

Consequences — [integrations/status.md](/04-integrations/status/) · [orion.md](/04-integrations/orion/). Holdings path: [ADR-024](#adr-024--holdings--orion-performance-source).

**Superseded 2026-08-25 by [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data)** — through the change-order mechanism this ADR itself named. One clause was replaced; the reasoning behind it was upheld rather than overturned, which is why this ADR is retained rather than deleted.

| Clause | Now reads |
|---|---|
| “does not call Orion Connect API **at request time**” | Still true, and now the load-bearing half. [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data) clause 1 permits Orion calls **only** from a scheduled worker — never inside a mobile request |
| “Orion data reaches mobile via Salesforce Tier A only” | **Replaced.** Holdings and account performance come from the Orion API; Salesforce carries everything else |
| “A staged Orion feed into Neopix requires a change order or superseding ADR” | Satisfied — that is what [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data) is |

---



### ADR-004 — Daily data cadence and "data as of"


|            |                   |
| ---------- | ----------------- |
| Status | Accepted          |
| Date | 2026-06-30        |
| Owners | Callaway, Product |
| Tags | data, ux          |


Context — Orion/eMoney data in SF updates roughly once per day.

Decision — Financial screens show **"data as of"** timestamp. No pull-to-refresh for live Orion intraday data in V1.

Consequences — All financial stories in pack specifies; `GET /meta/data-as-of`.

---



### ADR-005 — Platform feature flags vs Salesforce configurable options


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-06-30       |
| Owners | Neopix, Callaway |
| Tags | configuration    |


Context — Neopix distinguished code-level rollout from per-client visibility.

Decision — **Feature flags** = what is deployed and vetted (01-platform/config). **Configurable options** = what each client sees (Salesforce, Callaway LWC). New platform capabilities ship **disabled** until admin enables.

Consequences — [03-configuration/02-specify.md](/05-specs/03-configuration/02-specify/) **CFG-01**; [resolution.md](/05-specs/03-configuration/05-contracts/resolution/).

**Which side executes this** is answered by [ADR-049](#adr-049--feature-flag-resolution-moves-to-salesforce) (2026-08-27): **both**, and the split is deliberate. Salesforce computes the configurable-option tiers — firm-mandatory ∩ book defaults ∩ household overrides — and returns one effective map per household. The **platform layer does not move**: it stays with middleware and is applied last as a mask, so no Salesforce value can enable an integration that is not in the build.

---



### ADR-006 — All advisor and admin configuration in Salesforce


|            |                           |
| ---------- | ------------------------- |
| Status | Accepted                  |
| Date | 2026-06-30                |
| Owners | Neopix, Callaway          |
| Tags | configuration, salesforce |


Context — Avoid a second admin SPA; advisors already work in SF.

Decision — Per-client options, book defaults, bulk admin toggles, client-view preview, and invite action live in **Salesforce LWC**. Preview uses iframe to middleware-hosted client view.

Consequences — [03-configuration/01-overview.md](/05-specs/03-configuration/01-overview/). No separate admin web app. Preview iframe target: [ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface).

---



### ADR-007 — Okta invite via middleware


|            |                  |
| ---------- | ---------------- |
| Status | **Superseded**   |
| Date | 2026-06-30 · superseded 2026-08-21 |
| Owners | Neopix, Callaway |
| Tags | identity         |


Context — Invite-only access; no self-sign-up.

Decision — Advisor triggers **Invite to client portal** in SF → `POST /invites` → middleware provisions Okta user and sends email. Chain: Okta ↔ middleware ↔ SF Person Account. Person Account **PersonEmail** = Okta username.

Consequences — [02-specify.md](/05-specs/02-users/02-specify/) A-01, C-01.

**Superseded 2026-08-21.** Two clauses were replaced and the rest was carried forward, so this ADR is
retained as the origin of the invite chain rather than deleted.

| Clause | Superseded by | Now reads |
|---|---|---|
| "and sends email" | [ADR-048](#adr-048--invitation-and-system-email-delivered-by-salesforce) | Salesforce sends; middleware never dispatches mail |
| implicit — the link is the provider's set-password URL | [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) | the link is an opaque middleware token, exchanged at click time |
| "Okta" as the named provider | [ADR-055](#adr-055--auth0-is-the-client-identity-provider) | **Auth0** is the client IdP; the invite chain itself is unchanged |

What stands unchanged: invite-only access, no self-sign-up, `PersonEmail` = identity-provider
username, and the SF → middleware → provider chain. Middleware still provisions every identity;
[ADR-053](#adr-053--the-invite-call-is-synchronous) changes only *when* it answers.

---



### ADR-008 — Middleware on OnePoint Azure


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-06-30       |
| Owners | Neopix, OnePoint |
| Tags | hosting          |


Context — CISO preference; client owns production infra.

Decision — Neopix builds middleware; **OnePoint hosts** on Azure (likely). Client owns App Store, SSL, Okta tenant.

Consequences — [architecture.md](/02-architecture/architecture/) §3 (ownership / hosting).

---



### ADR-009 — Portfolio Orion-only; Planning eMoney-only


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-07-06       |
| Owners | Neopix, OnePoint |
| Tags | product, ux      |


Context — Workshop 6 separated advisory AUM from planning/held-away picture.

Decision — **Portfolio** = Orion-managed AUM (label may say OnePoint Portfolio / Powered by Orion for attribution — **do not brand eMoney vs Orion as separate products to clients**). **Planning** = eMoney-powered; **entire tab hidden** when client has no eMoney plan. Prefer **3 primary tabs** (Portfolio / Planning / …) over splitting “My Finances” + “Financial Plan”. Planning → Accounts = client-linked / held-away aggregation only (not Orion accounts).

Consequences — [07-portfolio/02-specify.md](/05-specs/07-portfolio/02-specify/), [08-planning/02-specify.md](/05-specs/08-planning/02-specify/), [ADR-029](#adr-029--home-without-emoney).

---



### ADR-010 — Dual allocation scopes


|            |                                   |
| ---------- | --------------------------------- |
| Status | Accepted                          |
| Date | 2026-07-06 · clarified 2026-07-10 |
| Owners | Neopix, OnePoint                  |
| Tags | data, ux                          |


Context — Orion subset vs full financial picture serve different questions. eMoney vs Orion **asset-class taxonomies do not match**; aligning is a large eMoney config project (Workshop 9).

Decision — Two calculations and **two separate allocation charts**: `portfolio_orion` (Portfolio + Home teaser) and `planning_combined` (Planning + Home net worth when planning enabled). **Never marry / remap** Orion and eMoney allocation categories into one taxonomy (OnePoint: “not ever try to marry them”).

Consequences — [data-model.md](/03-data/data-model/); [07-portfolio/02-specify.md](/05-specs/07-portfolio/02-specify/) **P-02**; [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-03**; [architecture.md §2](/02-architecture/architecture/#2-data-plane).

---



### ADR-011 — Orion wins on duplicate account numbers


|            |                                 |
| ---------- | ------------------------------- |
| Status | Accepted                        |
| Date | 2026-07-06 · refined 2026-07-10 |
| Owners | Neopix, OnePoint                |
| Tags | data                            |


Context — Orion and eMoney may both reference the same account. Workshop 9 prefers filtering eMoney accounts by **under management / not under management** rather than only account-number cross-ref.

Decision — When account numbers match, **Orion is authoritative** for balances/holdings. Into Planning/NW, sync **held-away / not under management** eMoney accounts (and other eMoney fact types per [ADR-038](#adr-038--net-worth-calculation)). Prefer **under-management flag** when available. Never double-count.

> **Mechanism clause reopened 2026-09-02 by [ADR-061](#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce) (Proposed).** Matching account numbers in middleware is not reachable against the resource as built: it returns no linked-account array to match against, and only `accountNumberMasked` — [ADR-059](#adr-059--account-numbers-are-masked-to-three-digits) records that de-duplication matches the **full** number, which never crosses the resource boundary. The **rule** is unchanged and still binding: Orion authoritative, never double-count. Only where it is enforced moves.

Consequences — Middleware aggregation in [architecture.md](/02-architecture/architecture/) §2; [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) Accounts tab.

---



### ADR-012 — No eMoney gauge embeds


|            |                    |
| ---------- | ------------------ |
| Status | Accepted           |
| Date | 2026-07-06         |
| Owners | Workshop consensus |
| Tags | ux, emoney         |


Context — Embedded eMoney gauges conflict with Orion-first presentation.

Decision — Rebuild allocation and planning UI in React Native; **no eMoney gauge embeds** in V1.

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/); custom charts only.

---



### ADR-013 — Roles and surfaces


|            |            |
| ---------- | ---------- |
| Status | Accepted   |
| Date | 2026-06-29 |
| Owners | OnePoint   |
| Tags | roles      |


Context — Workshop 3 defined who uses which surface.

Decision — Client: Okta → mobile app. Advisor: Salesforce only — per-client options + preview; no mobile login. Administrator: SF bulk toggles + optional **login-as-client** on native app with audit. **No advisor-facing mobile app.**

Consequences — [02-specify.md](/05-specs/02-users/02-specify/), [03-configuration/02-specify.md](/05-specs/03-configuration/02-specify/). Preview surface: [ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface).

**There is no admin portal, and “login as” is not one.** Administrators work in Salesforce — [ADR-006](#adr-006--all-advisor-and-admin-configuration-in-salesforce) puts every advisor and admin surface there and rules out a separate admin web app. Login-as-client runs on the **native app**, is restricted to Auth0 admin principals, and is audited as an `AdminImpersonationSession` with a 60-minute idle end ([architecture.md §5](/02-architecture/architecture/#5-identity) · [data-model.md](/03-data/data-model/) · E02 **AD-03 … AD-05**, **NFR-06**). It is **not** the advisor preview: preview is a Salesforce LWC iframing a Neopix-hosted web surface ([ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface)) and involves no impersonation at all. The two are separate mechanisms for separate roles, and they are routinely confused.

---



### ADR-014 — Feature configuration hierarchy


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-06-29       |
| Owners | Neopix, OnePoint |
| Tags | configuration    |


Context — Who can turn what on for whom.

Decision — (1) Firm mandatory always on. (2) Admin enables across advisor book; new features default off. (3) Advisor per-household overrides only. (4) Book transfer → defaults follow new primary advisor.

Consequences — [03-configuration/02-specify.md](/05-specs/03-configuration/02-specify/) **CFG-03**. Firm-mandatory list: [ADR-028](#adr-028--firm-mandatory--toggle-policy).

---



### ADR-015 — Home as neutral summary hub


|            |            |
| ---------- | ---------- |
| Status | Accepted   |
| Date | 2026-06-29 |
| Owners | OnePoint   |
| Tags | ux         |


Context — Avoid investments-first landing; equal access to all domains.

Decision — Home is a **summary hub** — greeting, shortcuts to Portfolio/Planning/Docs/Team/Insights, teasers, Action Required. Clarity, simplicity, warmth. Human support (Team) visible, not buried.

Consequences — [04-home/01-overview.md](/05-specs/04-home/01-overview/), [05-my-team/02-specify.md](/05-specs/05-my-team/02-specify/).

---



### ADR-016 — V1 Action Required — concrete items only


|            |                  |
| ---------- | ---------------- |
| Status | Accepted · **amended**           |
| Date | 2026-06-29 · amended 2026-09-12  |
| Owners | Neopix, OnePoint |
| Tags | alerts           |


Context — Clients asked for actionable tasks, not vague feeds.

Decision — Action Required **Must** types: ~~pending signatures,~~ broken linked accounts, profile proposal decided. **Should** (with Users **C-08**): missing required SF fields. **Should**: planning data updated notice. Won't: goal to-dos, advisor activity feed, journey timeline, money-movement alerts, payments schedule, OS push.

Consequences — [10-alerts/02-specify.md](/05-specs/10-alerts/02-specify/) AR-05–AR-07 Must/Should; **AR-04 Won't**; AR-10 Should; AR-11–AR-14 Won't.

**Amended 2026-09-12 — the signature alert left V1 on 2026-08-09 and this ADR did not follow.** [ADR-022](#adr-022--phase-1-explicit-exclusions) put DocuSign and interim signing out of Phase 1, and `10-alerts` v1.0.1 re-tagged **AR-04 Won't** with `document_signature_pending` struck from [computation.md](/05-specs/10-alerts/05-contracts/computation/); `09-documents` dropped **DOC-03**, the screen the alert would have deep-linked into, in the same revision. This ADR kept naming *pending signatures* as a Must type for five weeks afterwards.

That is not a cosmetic lag. [AGENTS.md](/agents/) puts ADRs above pack text, so **a reader following precedence correctly would have built AR-04** — the exact failure this bundle already recorded once, when ADR-034 went on reading *"Calendly is the V1 adapter"* after scheduling moved to V2 and every document below it disagreed ([ADR-056](#adr-056--scheduling-moves-to-v2)). Two clauses survive intact: the **Must** set is still concrete-items-only, and the alert types that remain — `linked_account_broken`, `profile_proposal_decided`, `missing_required_field` — are unchanged and were built 2026-09-12.

Nothing about the decision moved here; the record caught up with a decision made on 2026-08-09.

*Amended 2026-09-15 ([ADR-065](#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)):* the bell also
carries two **arrival** types, `insight_published` (**AR-15**) and `document_uploaded` (**AR-16**). They are not
tasks: nothing needs doing, something new is there to see. Since 2026-10-30 they are on the bell and the full
alert list only, and Home's Action Required section carries the concrete tasks this ADR names.

---



### ADR-017 — Insights V1 — RSS/website feed


|            |                                     |
| ---------- | ----------------------------------- |
| Status | Accepted                            |
| Date | 2026-07-06 · reconfirmed 2026-07-09 |
| Owners | Neopix, OnePoint                    |
| Tags | insights                            |


Context — CMS not ready; need simple V1 content path.

Decision — V1 = external insights feed (typically RSS/Atom or JSON from the firm website), same for all clients. Middleware normalizes into a standardized feed document then `InsightArticle` ([06-insights/05-contracts/feed.md](/05-specs/06-insights/05-contracts/feed/)). V2 = per-client preferences + agentic selection. Salesforce is not the V1 content CMS.

Consequences — [06-insights/02-specify.md](/05-specs/06-insights/02-specify/), [06-insights/05-contracts/](/05-specs/06-insights/05-contracts/feed/).

---



### ADR-018 — Effective feature-flag resolution


|            |                  |
| ---------- | ---------------- |
| Status | Superseded by [ADR-049](#adr-049--feature-flag-resolution-moves-to-salesforce) (2026-08-27) |
| Date | 2026-06-30       |
| Owners | Neopix, Callaway |
| Tags | configuration    |


Context — Two layers must compose predictably.

Decision — `effective = platform_feature_flags ∩ firm_mandatory ON ∩ admin_advisor_book_defaults ∩ advisor_household_overrides`. Middleware computes on `/me`; mobile does not merge locally.

**Superseded 2026-08-27 by [ADR-049](#adr-049--feature-flag-resolution-moves-to-salesforce)** — on the computation clause only. Salesforce now computes the firm / book / household merge and publishes one effective map per household; middleware applies the platform layer as a trailing mask. The formula, the intersection semantics and “mobile does not merge locally” are unchanged and still binding.

Consequences — [03-configuration/02-specify.md](/05-specs/03-configuration/02-specify/) **CFG-01**; [resolution.md](/05-specs/03-configuration/05-contracts/resolution/).

---



### ADR-019 — Holdings not in Salesforce today


|            |                  |
| ---------- | ---------------- |
| Status | Superseded       |
| Date | 2026-07-06       |
| Owners | OnePoint         |
| Tags | data, salesforce |


Context — Workshop 6 SF discovery; sandbox holdings empty.

Decision — Position-level holdings were not synced to SF at discovery; account list + summary balances were. Replaced by [ADR-024](#adr-024--holdings--orion-performance-source).

Consequences — See [ADR-024](#adr-024--holdings--orion-performance-source). Client owns SF data quality ([ADR-023](#adr-023--neopix-sow-vs-client-integration-boundary)).

---



### ADR-020 — eMoney contract signed (Tier B candidate)


|            |                                 |
| ---------- | ------------------------------- |
| Status | Accepted                        |
| Date | 2026-07-06 · refined 2026-07-10 |
| Owners | OnePoint                        |
| Tags | emoney, scope                   |


Context — Planning features need eMoney data beyond SF sync.

Decision — eMoney contract **signed Jul 6**. **eMoney fields sync into Salesforce**, then middleware reads SF (Tier A) for planning facts. Direct middleware eMoney API (Tier B) is **out of Neopix V1 SOW** ([ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow)). Prefer **field-level sync** over consuming eMoney reports as the primary mobile path. WebView remains for link/relink.

Consequences — [08-planning/01-overview.md](/05-specs/08-planning/01-overview/); [integrations/status.md](/04-integrations/status/).

---



### ADR-021 — Phase 1 target and milestones


|            |            |
| ---------- | ---------- |
| Status | Accepted   |
| Date | 2026-06-29 |
| Owners | Neopix     |
| Tags | delivery   |


Context — Phase 1 milestones committed for fly-in and pilot.

Decision — V1 = production-ready MVP for **October 2026 pilot**. **Late September 2026** = advisor fly-in demo (production-quality screens). End 2026 = broader rollout target.

Consequences — [05-specs/README.md](/05-specs/readme/) sequencing · Pilot bar: [prd.md §5.1](/product/prd/#51-pilot-definition-of-done).

---



### ADR-022 — Phase 1 explicit exclusions


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-07-07       |
| Owners | Neopix, OnePoint |
| Tags | scope            |


Context — Prevent scope creep from prototype and client wish-list.

Decision — Phase 1 excludes: Orion Connect **on the request path** from Neopix (the scheduled batch pull is in scope since [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data)), DocuSign in-app signing, full Profile/suitability auto-commit edit, advisor mobile app, chat/messaging, journey timeline, money-movement alerts, payments schedule, refer-a-friend (design may proceed; ship later), Jiffy / digital intake, eMoney gauge embeds, full eMoney platform breadth, client analytics, Orion transactions / cost basis. DocuSign this delivery = list + alert only (in-app signing Won't).

Profile: clients propose field changes for staff review/approve — not unrestricted self-edit ([02-users/02-specify.md](/05-specs/02-users/02-specify/) C-07, A-09, C-25 Must; C-08 / AR-06 Should). Portfolio portal extras deferred to [ADR-044](#adr-044--orion-portal-parity-for-v1-portfolio).

Consequences — Each specify Out of scope section; Phase 2 in [05-specs/README.md](/05-specs/readme/#phase-2-post-v1) (includes indicative Cost). Client / product analytics: Won't this delivery — obligations and UX implications in [architecture §10.10](/02-architecture/architecture/#1010-product--user-analytics-wont); indicative Cost [P2-06](/05-specs/readme/#phase-2-post-v1). Do not confuse with required ops signals ([architecture §9.7](/02-architecture/architecture/#97-ops-signals-required-vendor-phase-b)).

---



### ADR-023 — Neopix SOW vs client integration boundary


|            |            |
| ---------- | ---------- |
| Status | Accepted   |
| Date | 2026-06-30 |
| Owners | Neopix     |
| Tags | scope      |


Context — Workshop 4 ownership boundary between Neopix delivery and client/Callaway integrations.

Decision — Neopix SOW: mobile app, UI/UX design (Figma), middleware, SF REST sync, Okta (middleware), field gap analysis. Client/Callaway own: Orion API, SF↔Orion data accuracy, supplemental SF hydration, insights content/platform build-out. Assumption: Salesforce Tier A data is accurate for mobile display; accuracy of Orion→SF sync is outside Neopix runtime. Neopix authors the design system and screens. Material UX changes need Neopix design change control + client re-approval.

Consequences — [integrations/status.md](/04-integrations/status/).

---



### ADR-024 — Holdings / Orion performance source


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted · **amended**           |
| Date | 2026-07-06 · accepted 2026-07-17 · amended 2026-08-25 |
| Owners | Neopix, OnePoint                 |
| Tags | data, portfolio, orion           |


Context — Holdings often absent from SF sandbox. Portfolio packs lock Salesforce-only reads for this delivery ([ADR-019](#adr-019--holdings-not-in-salesforce-today) superseded).

Decision — For this delivery, **holdings and account performance come from Salesforce (Tier A)** only. Neopix does **not** call Orion Connect live ([ADR-003](#adr-003--no-orion-connect-api-in-neopix-scope)). Client-side Orion→AWS staging / Tier C is **out of Neopix V1 SOW** ([ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow)). Missing SF rows → `unavailable` / empty list — do not invent holdings. Tax-lot drill-down remains Won't ([P-08](/05-specs/07-portfolio/02-specify/)).

Consequences — [07-portfolio/05-contracts/salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/); [ADR-037](#adr-037--holdings-storage-schema).

**Amended 2026-08-25 by [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data).** “Salesforce (Tier A) **only**” no longer holds: holdings and account performance are pulled from the Orion API on a daily schedule. The record volume is the reason they were thin in Salesforce in the first place — *“when you start pulling in holdings and transactions, it’s such a large quantity of records that the API in the Salesforce is too slow”* (Brandon Gage, 25 Aug). Two clauses survive intact and still bind: **missing rows render `unavailable` or an empty list — do not invent holdings**, and tax-lot drill-down (P-08) remains Won’t under [ADR-044](#adr-044--orion-portal-parity-for-v1-portfolio). Performance is the one figure whose Orion availability is unverified; if Orion does not serve it, it stays Salesforce-sourced.

---



### ADR-025 — Tier B and Tier C in Neopix SOW


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted · **amended**           |
| Date | 2026-07-06 · accepted 2026-07-17 · amended 2026-08-25 |
| Owners | Neopix                           |
| Tags | scope, emoney, orion             |


Context — Original SOW was Tier A (SF sync) only. eMoney contract signed; Orion holdings staging was explored.

Decision — **Tier B (direct eMoney API reads) and Tier C (Orion holdings staging) are out of Neopix V1 SOW.** Planning facts via SF sync where possible; link/relink via eMoney WebView; documents via VaultProvider. Direct Orion/eMoney API work requires a **change order**.

Consequences — Do not implement Tier B/C without CO. [ADR-023](#adr-023--neopix-sow-vs-client-integration-boundary); [ADR-020](#adr-020--emoney-contract-signed-tier-b-candidate).

**Amended 2026-08-25 by [ADR-064](#adr-064--orion-api-supplements-salesforce-for-portfolio-data).** **Tier C is now in the SOW** — through exactly the change order this ADR required, scoped at 120 hours over three weeks against a 13 September target. **Tier B is unchanged and stays out.** eMoney planning data continues to arrive through Salesforce and the volume never justified a direct path — *“we’re talking like one one-hundredth of the amount of data”* (Brandon Gage, 25 Aug). This opens one direct integration, not two.

**Proposed amendment, 2026-11-18 — [ADR-072](#adr-072--emoney-linking-runs-in-emoneys-ui-components).** Three kinds of direct eMoney call, so that eMoney's linking components can run in the app: the token endpoint; a client search by email in the Planning API to find the client's eMoney id; and enrolling that client in OnePoint's aggregation application. Middleware reads only that id, and writes only the enrolment; planning data still arrives through Salesforce, so Tier B as defined here stays out. Whether this needs a change order is ADR-072's first open item.

---



### ADR-026 — Householding and account privacy


|            |                                                   |
| ---------- | ------------------------------------------------- |
| Status | Accepted                                          |
| Date | 2026-07-06 · accepted 2026-07-17 (build fallback) |
| Owners | OnePoint, OnePoint compliance                     |
| Tags | compliance, data                                  |


Context — Today all household members see all accounts. Compliance may later require per-person visibility.

Decision — Build fallback Accepted: household-wide visibility of Orion FAs under the CRM parent. Per-person FAR filtering is **out of this delivery** until compliance publishes rules (Phase 2).

Controls (compensating — this delivery) — See [architecture §9.5](/02-architecture/architecture/#95-compensating-controls-accepted-risk-adrs). Risk acceptance: OnePoint compliance.

Consequences — [07-portfolio/01-overview.md](/05-specs/07-portfolio/01-overview/) account visibility; [data-model.md](/03-data/data-model/) FAR deferred.

---



### ADR-027 — Salesforce Client Entity mapping


|            |                                                   |
| ---------- | ------------------------------------------------- |
| Status | Accepted                                          |
| Date | 2026-07-06 · accepted 2026-07-17 (build fallback) |
| Owners | Callaway, OnePoint                                |
| Tags | salesforce, data-model                            |


Context — FA primary owner is Client Entity (Orion child Account), not Person Account. Traverse parent → client entities → FAs.

Decision — Build fallback Accepted: use the observed hierarchy from the SF sandbox export — parent CRM Account → Client Entity children → Financial Accounts. Middleware entity model follows [data-model.md](/03-data/data-model/) § Salesforce hierarchy. Refine field names if FSC walkthrough differs; do not block build.

Consequences — [07-portfolio/05-contracts/salesforce.md](/05-specs/07-portfolio/05-contracts/salesforce/); [data-model.md](/03-data/data-model/).

---



### ADR-028 — Firm-mandatory / toggle policy


|            |                                                   |
| ---------- | ------------------------------------------------- |
| Status | Accepted                                          |
| Date | 2026-06-29 · accepted 2026-07-17 (build fallback) |
| Owners | OnePoint                                          |
| Tags | configuration, compliance                         |


Context — Some features may become non-disableable; compliance may require same UX for same service. Firm-mandatory key list not published.

Decision — Build fallback Accepted: ship the CFG resolution mechanism ([ADR-014](#adr-014--feature-configuration-hierarchy), [ADR-018](#adr-018--effective-feature-flag-resolution)). **No keys are firm-mandatory** for this delivery except platform defaults (new capabilities ship **disabled**). Household/advisor overrides remain allowed per catalog. Compliance may publish a mandatory list later without changing the mechanism — promote keys then.

Consequences — [03-configuration/02-specify.md](/05-specs/03-configuration/02-specify/) **CFG-03** / **CFG-04**; [ADR-033](#adr-033--ytd-realized-gainloss-card) stays flag-gated.

---



### ADR-029 — Home without eMoney


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-07-09       |
| Owners | Neopix, OnePoint |
| Tags | ux               |


Context — Clients without eMoney still have Orion portfolio. No liabilities without eMoney → no meaningful net worth.

Decision — When `planning_enabled` is false / no eMoney plan: **hide** Planning tab, Home net worth, and planning allocation. Show Orion portfolio allocation teaser only; Home deep-links to Portfolio. Prefer 3-tab shell without Planning.

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) PL-01; [04-home/01-overview.md](/05-specs/04-home/01-overview/); [ADR-009](#adr-009--portfolio-orion-only-planning-emoney-only).

---



### ADR-030 — Document vault API path


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | Neopix, Callaway, OnePoint       |
| Tags | documents, emoney                |


Context — Prototype labels eMoney Vault / DocuSign. Firm may later move vault product.

Decision — This delivery uses **eMoney Vault** via middleware **VaultProvider** ([vault.md](/05-specs/09-documents/05-contracts/vault/)) — ADR-002 exception for document binary/metadata. In-app DocuSign remains Won't. If vault product changes, swap the adapter; mobile API stays stable.

Consequences — [09-documents/01-overview.md](/05-specs/09-documents/01-overview/); DOC-01–DOC-07 Must; DOC-08 Won't.

> **Vendor clause reopened 2026-09-07 by [ADR-062](#adr-062--egnyte-is-the-document-vault) (Proposed).**
> The firm's documents are in **Egnyte**, not eMoney Vault, and Callaway's own Salesforce org has said
> so all along — `Account.Egnyte_CustomFolderPath__c` carries the per-household folder path. This ADR
> anticipated exactly this ("if vault product changes, swap the adapter; mobile API stays stable") and
> that is what happened: the port was named `VaultProvider`, so the change is configuration rather than
> a rewrite. What does **not** swap silently is the naming — `providerId()` and the "Powered by eMoney
> Vault" attribution are wrong the moment Egnyte ships, and three contract clauses have no Egnyte
> equivalent. ADR-062 carries all of it. The ADR-002 exception, the DocuSign Won't, and the stable
> mobile API stand unchanged.

---



### ADR-031 — Biometric unlock


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | OnePoint                         |
| Tags | security                         |


Context — Face ID / fingerprint nice-to-have for re-auth convenience.

Decision — **Won't** for this delivery. Unlock uses password / existing session only ([C-23](/05-specs/02-users/02-specify/#c-23--unlock-with-biometrics) Won't).

Consequences — [11-release/01-overview.md](/05-specs/11-release/01-overview/); Phase 2 candidate.

---



### ADR-032 — Push notifications scope


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | OnePoint                         |
| Tags | notifications                    |


Context — Client survey wants messaging; push useful for alerts and insights.

Decision — **Won't** OS push (APNs/FCM) for this delivery. Notification surface = **in-app bell badge** counting Action Required ([AR-01](/05-specs/10-alerts/02-specify/#ar-01--see-the-notification-badge)). Push preference UI (**C-10**) is also **Won't** — no opt-in record without OS push. APNs/FCM is Phase 2 ([P2-03](/05-specs/readme/#phase-2-post-v1)).

Consequences — AR-14 / C-16 / IC-04 / DOC-10 / C-10 Won't.

*Note 2026-09-15:* new articles and new vault documents reach the client as in-app bell rows instead
(**AR-15**, **AR-16**, [ADR-065](#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)). This ADR
is upheld: still no OS push, and IC-04 and DOC-10 stay Won't.

---



### ADR-033 — YTD realized gain/loss card


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | OnePoint                         |
| Tags | portfolio, configuration         |


Context — Portfolio summary card; may become firm-mandatory later.

Decision — Ship **flag-gated** via `portfolio_ytd_realized_gl`. Not firm-mandatory this delivery ([ADR-028](#adr-028--firm-mandatory--toggle-policy)). Omit the card when flag false or value unavailable ([P-01](/05-specs/07-portfolio/02-specify/)).

Consequences — [07-portfolio/02-specify.md](/05-specs/07-portfolio/02-specify/) **P-01**; CFG-04 catalog.

---



### ADR-034 — Calendly depth in V1


|            |            |
| ---------- | ---------- |
| Status | Accepted   |
| Date | 2026-07-09 |
| Owners | OnePoint   |
| Tags | team       |


Context — Prototype shows per-member meeting types; Zoom/phone configured in Calendly.

Decision — V1 = **provider-agnostic deep-link / WebView** for availability ([05-my-team/05-contracts/scheduling.md](/05-specs/05-my-team/05-contracts/scheduling/)). **Calendly** is the V1 adapter. Meeting type (Zoom vs phone) is configured in the provider, not custom app logic. Hide **Schedule** when member has no scheduling ability (advisor-configured SF attribute / mapping). Full provider API / embedded widget enhancement is optional later. Replacing Calendly must not require mobile schema changes if the new provider supplies HTTPS booking URLs.

Consequences — [05-my-team/02-specify.md](/05-specs/05-my-team/02-specify/) **MT-03**; `team_scheduling` flag; OpenAPI `schedulingUrl`.

**Superseded 2026-08-27 by [ADR-056](#adr-056--scheduling-moves-to-v2).** The depth described here is
still what scheduling looks like when it is built — what changed is *when*. Read this ADR as the V2
design, not as V1 scope.

---



### ADR-035 — Multi-household switcher


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | Callaway                         |
| Tags | data-model, ux                   |


Context — Person may link to multiple child households (N > 1).

Decision — **Won't** in-app household switcher this delivery ([C-22](/05-specs/02-users/02-specify/#c-22--switch-active-household) Won't). Session scoped to the authenticated user's **primary / active** permitted household (`ClientUser.active_household_id`). Multi-household UX is Phase 2.

Consequences — `/me` household graph may list children for future use; UI does not switch.

---



### ADR-036 — Alert persistence model


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | Neopix                           |
| Tags | data-model, alerts               |


Context — Alerts may be computed at read time or stored. Workshop 8: advisors want custom Action Required items.

Decision — **Virtual compute at read time** for Must/Should alert types this delivery ([computation.md](/05-specs/10-alerts/05-contracts/computation/)). Dismiss state for informational alerts may be stored in middleware. **Advisor-authored** persisted Action Required items are **Won't** until a follow-up ADR ([ADR-016](#adr-016--v1-action-required--concrete-items-only)).

Consequences — [10-alerts/01-overview.md](/05-specs/10-alerts/01-overview/).

---



### ADR-037 — Holdings storage schema


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-07 · accepted 2026-07-17 |
| Owners | Neopix                           |
| Tags | data-model, portfolio            |


Context — Depends on ADR-024 source choice (now SF Tier A).

Decision — Middleware exposes **normalized** `Holding` **rows** mapped from Salesforce position/holding fields ([data-model.md](/03-data/data-model/) §3.4). Do not ship opaque `SFEntitySnapshot` JSON as the mobile holdings contract.

Consequences — [07-portfolio/02-specify.md](/05-specs/07-portfolio/02-specify/) **P-06**; OpenAPI holdings schema.

---



### ADR-038 — Net worth calculation


|            |                            |
| ---------- | -------------------------- |
| Status | Accepted                   |
| Date | 2026-07-10                 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | data, planning             |


Context — eMoney displays net worth that may not match an Orion-first mobile composition. Insurance cash value can count toward NW; death benefit does not.

Decision — Middleware computes net worth for Planning/Home as:

```
total_assets  = Σ Orion managed accounts
              + Σ eMoney held-away / external accounts (not under mgmt)
              + insurance cash value (if present)
              + real estate / home value when synced ([ADR-043](#adr-043--real-estate--zillow-home-value))
total_liabilities = eMoney liability figures (mortgages, loans, etc.)
net_worth = total_assets − total_liabilities
```

Do not trust eMoney’s displayed NW totals as the source of truth. Recalculate from accounts + facts synced via SF (Tier A). Home value is included when the eMoney→SF field is present ([ADR-043](#adr-043--real-estate--zillow-home-value)).

> **Formula clause reopened 2026-09-02 by [ADR-060](#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) (Proposed).** The `Σ eMoney held-away / external accounts` term assumes a per-account eMoney decomposition that the Salesforce resource does not return — there is no linked-account array in the 26 Aug `financial-accounts` contract, and the eMoney half arrives only as plan-level `total_assets` / `total_liabilities`. The **intent** of this ADR is unchanged and still binding: middleware computes net worth, and eMoney's displayed total is never the served headline. Only the composition is restated in terms of what exists.

> **Intent clause proposed for supersession 2026-10-21 by [ADR-071](#adr-071--net-worth-is-calculated-in-salesforce) (Proposed).** Salesforce now publishes the household figure itself (`portfolio.householdNetWorth`), so "middleware computes net worth" would no longer hold. The prohibition survives in substance: eMoney's displayed total is still not served as the headline — the Salesforce figure replaces its Orion-managed part with Orion's value. This ADR stands as written until ADR-071 is Accepted.

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) PL-02; [architecture.md §2](/02-architecture/architecture/#2-data-plane); [data-model.md](/03-data/data-model/).

---



### ADR-039 — Client expense edit path


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-10 · accepted 2026-07-17 |
| Owners | Callaway, OnePoint               |
| Tags | planning, ux                     |


Context — Expense changes are advisor-collaboration territory for this delivery.

Decision — **Won't** in-app expense edit this delivery. Expenses are **read-only** ([PL-06](/05-specs/08-planning/02-specify/) Must; [PL-13](/05-specs/08-planning/02-specify/#pl-13--edit-expenses-in-app) Won't). Contact-advisor CTA for plan changes is allowed in UX copy. Phase 2 if write-back is proven.

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/).

---



### ADR-040 — Institution-first eMoney linking


|            |                      |
| ---------- | -------------------- |
| Status | Accepted             |
| Date | 2026-07-14           |
| Owners | Neopix, OnePoint     |
| Tags | planning, emoney, ux |


Context — eMoney aggregation connects via institution, then the client selects accounts to pull.

Decision — Planning → Accounts linking is **institution-first** via eMoney API / hosted flow:

1. Client searches institutions (search bar required; show a short **most popular** list under search so users know the catalog is larger).
2. Client authenticates at the institution.
3. Client selects accounts to link; accounts sync into eMoney → SF → middleware.
4. Linked account rows **must show institution name** (clients refer to “my Fidelity / Wells Fargo account”).
5. Relink / broken-connection flows remain on the same path.

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) PL-08 / PL-09 / PL-10; [data-model.md](/03-data/data-model/) `LinkedExternalAccount`; [ADR-041](#adr-041--manual-held-away-account-entry), [ADR-042](#adr-042--account-nickname-write-back).

---



### ADR-041 — Manual held-away account entry


|            |                                                  |
| ---------- | ------------------------------------------------ |
| Status | Accepted                                         |
| Date | 2026-07-14 · updated 2026-07-17 (discovery lock) |
| Owners | Neopix, OnePoint                                 |
| Tags | planning, emoney                                 |


Context — eMoney supports adding accounts without a live feed (name, value, where held, last updated). Useful for private equity / one-offs. Write-back to eMoney/SF unproven for this delivery.

Decision — **Won't** for this delivery. Manual held-away entry is a Phase 2 candidate **if** middleware can write the fact back to eMoney (or SF sync mirrors it). Until then, clients use **Link institution** only ([ADR-040](#adr-040--institution-first-emoney-linking)).

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-12** Won't; `LinkedExternalAccount.is_manual` retained in [data-model.md](/03-data/data-model/) for future use.

---



### ADR-042 — Account nickname write-back


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-14 · accepted 2026-07-17 |
| Owners | Neopix, OnePoint                 |
| Tags | planning, emoney, api            |


Context — Clients rename accounts in eMoney today; in-app rename desired; API write-back unconfirmed.

Decision — **Won't** nickname write-back this delivery ([PL-14](/05-specs/08-planning/02-specify/#pl-14--edit-linked-account-nickname) Won't). Display `nickname` when present ([PL-08](/05-specs/08-planning/02-specify/)). Phase 2 if bidirectional sync is confirmed.

Consequences — `LinkedExternalAccount.nickname` read-only in API.

---



### ADR-043 — Real estate / Zillow home value


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-14 · accepted 2026-07-17 |
| Owners | Callaway, OnePoint               |
| Tags | planning, emoney, net-worth      |


Context — eMoney can pull home value; OnePoint wants it in net worth when available.

Decision — **Include home-value in middleware net-worth composition when the fact is synced** from eMoney→SF ([ADR-038](#adr-038--net-worth-calculation)). No dedicated Zillow / real-estate UI surface this delivery — value rolls into assets / NW totals only. Absent field → omit (do not invent).

Consequences — [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-02**; SF field map when available.

---



### ADR-044 — Orion portal parity for V1 Portfolio


|            |                                 |
| ---------- | ------------------------------- |
| Status | Accepted · **amended**           |
| Date | 2026-07-14 · updated 2026-07-17 · amended 2026-09-11 |
| Owners | Neopix, OnePoint                |
| Tags | portfolio, orion, scope         |


Context — Orion portal has richer surfaces (transactions, benchmarks, activity) than Phase 1 needs. Holdings list rows remain in scope; tax-lot detail stays out.

Decision — Phase 1 Portfolio sticks to prototype scope: household/account summary, YTD (flag-gated), allocation by category and class, managed accounts, account summary / performance / holdings. Orion portal extras (transactions/activities, benchmarks, activity summary, portfolio vs net invested as separate cards) are Won't for this delivery.

Consequences — [07-portfolio/02-specify.md](/05-specs/07-portfolio/02-specify/) Won't **P-08–P-10**; [ADR-022](#adr-022--phase-1-explicit-exclusions); [ADR-024](#adr-024--holdings--orion-performance-source).

**Amended 2026-09-11 by the OnePoint scope decision confirmed in the client email of 2026-09-02.** The scoped surface changes; the parity principle does not. Three clauses of the Decision above no longer hold:

| Clause as written 2026-07-14 | Now reads |
|---|---|
| “allocation by category **and class**” | **By category only.** *“Asset Category Allocation - Keep. Asset Class Allocation - Remove.”* Asset Class Allocation is out of the product, not deferred to V2 ([P-02](/05-specs/07-portfolio/02-specify/#p-02--see-orion-asset-allocation)) |
| “account summary / **performance** / holdings”, with performance implicitly over the 1M–3Y set | **Performance at household *and* account level, over exactly two periods** — Year to Date and Last Year (Prior Full Year). *“Performance will be available at the household and account level for only the following time periods…”* ([P-05](/05-specs/07-portfolio/02-specify/#p-05--see-portfolio-and-account-performance)) |
| “Orion portal extras … are Won't for this delivery”, listing **activity summary** and **portfolio vs net invested** | Unchanged — and now joined by one **addition**: a two-bar performance chart under Asset Category Allocation, behind `portfolio_performance_chart`, **defaulted on**, at household and account level ([P-11](/05-specs/07-portfolio/02-specify/#p-11--see-the-performance-bar-chart)). It is not an Orion-portal extra; it is a client-specified surface for data [P-05](/05-specs/07-portfolio/02-specify/#p-05--see-portfolio-and-account-performance) already carries |

Two clauses survive intact and still bind: **P-08 tax lots, P-09 transactions / activities and P-10 benchmark comparison remain Won't**, and Phase 1 Portfolio is still scoped to what the client asked for rather than to Orion portal breadth. This is why the ADR is amended rather than superseded — its reasoning was upheld, and only the surface list moved.

**On the evidence.** The authority is the client email of **2026-09-02**, in which the OnePoint CEO replied *“Confirmed.”* to a written Neopix summary of the three screens and added *“Same experience should exist when clicking on any of the individual investment accounts as well.”* That email was **never posted to the project Slack channel**. The Slack thread, read alone, supports the opposite reading on every point above — three separate analyses reconstructed the decision wrongly from it before the email surfaced. **Do not re-derive this ADR from Slack.** Where the two disagree, the email governs.

---



### ADR-045 — Nav shell V1 vs V2 (3 vs 4 tabs)


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-07-14 · accepted 2026-07-17 |
| Owners | OnePoint                         |
| Tags | ux, navigation                   |


Context — Design explored 3-page vs 4-page shells for the Phase 1 freeze.

Decision — **Ship the Figma shell as frozen for this delivery.** When Planning is hidden, prefer the **3-tab** shell ([ADR-029](#adr-029--home-without-emoney)). **Profile remains reachable** when `profile_enabled` regardless of tab count ([C-05](/05-specs/02-users/02-specify/)). Tab chrome is not a Must story — domain packages define content.

Consequences — [04-home/01-overview.md](/05-specs/04-home/01-overview/); Figma is layout authority for build ([AGENTS.md](/agents/)).

### ADR-046 — MFA off for this delivery (client mobile)


|            |                           |
| ---------- | ------------------------- |
| Status | Accepted                  |
| Date | 2026-07-15                |
| Owners | OnePoint / Neopix         |
| Tags | identity, security, scope |


Context — Client MFA policy was unresolved; identity stories cannot leave MFA as an unspoken gap. Wealth mobile access is invite-only via Okta.

Decision — For this delivery, **Okta MFA is not enforced** on client mobile login, invite accept, or password flows. [02-specify.md](/05-specs/02-users/02-specify/) **C-21** remains Won't. Revisit when firm MFA policy requires enrollment; then promote C-21 and update Okta factors.

Controls (compensating — this delivery) — See [architecture §9.5](/02-architecture/architecture/#95-compensating-controls-accepted-risk-adrs). Risk acceptance: OnePoint security (with Neopix).

Consequences — No MFA challenge UX in V1 mobile; security relies on the compensating controls above, not on MFA.

### ADR-047 — Advisor preview requires a web-deliverable client surface


|            |                                            |
| ---------- | ------------------------------------------ |
| Status | Accepted                                   |
| Date | 2026-07-19                                 |
| Owners | Neopix, Callaway                           |
| Tags | configuration, salesforce, scope, delivery |


Context — [ADR-006](#adr-006--all-advisor-and-admin-configuration-in-salesforce) and CFG-02 put client-view preview in a Salesforce LWC iframe. The production client is React Native; a native binary cannot be embedded in Lightning.

Decision — Preview is a Neopix-hosted web client surface. Salesforce obtains a short-lived household-scoped session ([E03 OpenAPI](/05-specs/03-configuration/05-contracts/openapi/)) and iframes `previewUrl`. The web client uses the same `/api/v1` APIs and effective-flag resolution as mobile (E03 NFR-04).

Pilot minimum: flag-accurate shell from `/me` + `/home`. Closer screen parity (e.g. RN Web / Expo web) is a follow-on workstream unless OnePoint waives visual parity. Admin device impersonation (AD-03) is not a substitute.

Out: Embedding the iOS/Android binary in Salesforce; a second full admin SPA.

Consequences — Neopix: preview host + `preview-session` + AuthZ. Callaway: LWC iframe. CFG-02 delivery includes the preview web surface alongside mobile. [E03](/05-specs/03-configuration/01-overview/) · [architecture §5](/02-architecture/architecture/#5-identity) · [tech-spec-proposal](/06-engineering/tech-spec-proposal/).

---



### ADR-048 — Invitation and system email delivered by Salesforce


|            |                                    |
| ---------- | ---------------------------------- |
| Status | **Accepted**                       |
| Date | 2026-07-29 · accepted 2026-08-21   |
| Owners | Callaway, OnePoint, Neopix         |
| Tags | identity, integration, delivery    |


Context — [ADR-007](#adr-007--okta-invite-via-middleware) has middleware provision the identity **and send the invitation email**; [auth0.md](/04-integrations/auth0/) and [data-model.md](/03-data/data-model/) §1.3 step 6 repeat that split. Middleware composes and dispatches the message itself because **C-01** requires an App Link that opens the installed app with a store fallback, which the identity provider's stock template cannot express — and a tenant has one shared template for invite and reset, so letting the provider send it would make reset mail read like a welcome.

The cost of that choice is an SMTP relay and a verified sender domain, tracked as a client-owned open item in [02-users/01-overview.md](/05-specs/02-users/01-overview/) §9. Without it nothing is dispatched, which is why **A-01**, **A-02** and **C-01** remain blocked on infrastructure rather than on logic.

The Jul 29 Salesforce sync (workshop 11, external resource) agreed to use **Salesforce native email templates** for invitation and system mail, with no third-party email integration. A Salesforce template can carry an arbitrary URL, so unlike the provider's template it can hold the C-01 App Link — which removes the original reason the send moved into middleware.

Decision — Delivery of the invitation and password-reset message moves to **Salesforce email templates**. Middleware continues to own identity provisioning, the invite lifecycle and status write-back; it no longer composes or dispatches the message.

**Boundary — middleware hands over a finished URL.** Middleware mints an opaque token, wraps it in the C-01 App Link (`https://{mobile-host}/invite/{token}`), and supplies **one ready-to-merge URL**; the Salesforce template does nothing but place it. Salesforce must not assemble the link from a host and a token of its own. *Amended 2026-11-18:* the token travels in the fragment, `https://{mobile-host}/invite/#{token}` ([ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).

*Corrected on acceptance:* this clause previously read "mints the one-time set-password link". Under [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) no provider credential is minted at invite time at all — the set-password ticket is created when the client clicks. The boundary is otherwise unchanged.

**Scope — both client-facing messages.** This decision covers the **invitation** and the **password-reset** message. The reset message was previously described here as provider-delivered and unaffected; it is now delivered by Salesforce on the same mechanism, from a second template, so that no client-facing mail originates in middleware and neither side maintains half a send path. Advisor-triggered reset (**A-05**) rides the response of the Salesforce-initiated call exactly as the invitation does. Client-triggered reset (**C-04**) starts in the app, so middleware calls Salesforce to dispatch — the one inbound route Callaway builds.

The deep-link scheme, the App Link host and the store-fallback behaviour are mobile-surface concerns. Split across both sides, every change to them becomes a Callaway deploy *and* a Neopix deploy, and the two can disagree while both look correct in isolation. Keeping composition in one place leaves the template deliberately dumb.

This narrows the "and sends email" clause of [ADR-007](#adr-007--okta-invite-via-middleware) only. Everything else in ADR-007 stands: invite-only access, no self-sign-up, `PersonEmail` = identity-provider username, and the SF → middleware → provider chain.

**Accepted 2026-08-21.** Condition 3 was removed rather than granted: [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) means Salesforce receives an opaque invite token and never a credential, so the data-classification objection no longer applies. Conditions 1 and 2 remain **outstanding with Callaway** and are tracked in [status.md](/04-integrations/status/) — compliance sign-off must now cover the reset message as well as the invitation, per the scope clause above. Building proceeds on the decision; sending real client mail waits on those two.

The three original conditions, retained for the record:

1. **Compliance** confirms Salesforce templates may carry client invitation mail (OnePoint / Callaway).
2. A Salesforce template can carry the **C-01 App Link** `https://{mobile-host}/invite/{token}` and the store-fallback interstitial (Callaway).
3. **Handling of the set-password link is agreed.** It is a single-use account-takeover credential. Routing it through Salesforce puts it in the org at least transiently, and [data-model.md](/03-data/data-model/) data classification places secrets in "never" for Salesforce persistence and logs. Requires an explicit decision that the link may transit Salesforce without being stored on the Person Account or in field history. **[ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) is the proposed answer** — Salesforce receives an opaque invite token rather than the credential, which removes the condition rather than granting an exception to it. If ADR-052 is rejected, this condition returns unanswered.

On acceptance the middleware send path is retired and the SMTP relay stops being a delivery dependency. The email port itself is retained behind configuration so the fallback remains available if compliance later restricts Salesforce delivery.

**Implementation status — Callaway has built the Salesforce side ahead of ratification (14 Aug).** The Person Account layout now carries an **Invite to Mobile App** quick action that edits client detail and suitability before sending, saves without sending, previews the message, and sends without previewing; the button relabels to **Resend Mobile App Invite** once an invitation exists. A live email template is deployed in the sandbox. Two consequences follow that the acceptance conditions above did not anticipate:

- **Save-without-sending separates minting from dispatch in time.** A credential minted when the advisor saves may be dead when they send. This is what makes condition 3 a correctness problem and not only a security one, and it is the second argument for ADR-052.
- **The relabelled resend button must call `POST /api/v1/invites/{inviteId}/resend`.** The 60-second and three-per-24-hour limits in **A-02** are enforced in middleware under an advisory lock. A Salesforce-side send that does not traverse that route bypasses them, and the limits exist because cancel-then-reinvite could otherwise mail a client without bound.

Neither changes the decision; both are build constraints on it, and both are recorded in [02-users/02-specify.md](/05-specs/02-users/02-specify/) A-01 / A-02.

Consequences — Closes the **SMTP relay** open item in [02-users/01-overview.md](/05-specs/02-users/01-overview/) §9 and unblocks **A-01**, **A-02**, **C-01**. Requires updating [auth0.md](/04-integrations/auth0/) (middleware responsibility list) and [data-model.md](/03-data/data-model/) §1.3 step 6, and adds a field to the invite write-back so the composed URL reaches Salesforce.

Middleware keeps link minting and App Link composition per the boundary above; what it stops doing is dispatch. The email port stays, so the send path becomes a configuration swap rather than a deletion, and the relay remains available as a fallback if compliance restricts Salesforce delivery later.

**A-05** reset mail moves with the invitation, per the scope clause above — it was previously carved out here as provider-delivered, and that carve-out is withdrawn. Point 3 needs no compensating control in [architecture §9](/02-architecture/architecture/#9-security-baseline), because ADR-052 removes the credential from the Salesforce path rather than accepting it there.

---



### ADR-049 — Feature-flag resolution moves to Salesforce


|            |                                    |
| ---------- | ---------------------------------- |
| Status | Accepted                           |
| Date | 2026-07-29 (accepted 2026-08-27)   |
| Owners | Callaway, Neopix                   |
| Tags | configuration, integration         |


Context — [ADR-018](#adr-018--effective-feature-flag-resolution) (2026-06-30) puts the merge in middleware: *"Middleware computes on `/me`; mobile does not merge locally."* The Jul 29 Salesforce sync (workshop 11, external resource) decided the opposite for the computation itself — the platform / advisor / user hierarchy is *"calculated and stored in Salesforce"*, so middleware receives a ready-to-use effective state rather than resolving multi-level logic.

Both records agree on the **shape** of the merge. [ADR-014](#adr-014--feature-configuration-hierarchy) and the Workshop 4 transcript describe the same three configurable-option tiers, and the worked example recorded there — a feature defaulted on across an advisor's book, then disabled for individual clients within it — is what the advisor tier exists for. What changed on Jul 29 is only **who executes it**.

Decision — Salesforce computes `firm-mandatory ∩ book defaults ∩ household overrides` and returns one effective map per household. Middleware applies the **platform** layer as a trailing mask and serves the result.

**The platform layer does not move.** It is what the binary and its integrations support, and it stays with middleware per [ADR-005](#adr-005--platform-feature-flags-vs-salesforce-configurable-options): no Salesforce value can enable an integration that is not in the build. Applied last and still winning when off — including over a firm-mandatory key — which is arithmetically identical to the leading `platform → stop` step in ADR-018.

This narrows the "Middleware computes on `/me`" clause of ADR-018 only. The formula itself, the intersection semantics, and "mobile does not merge locally" all stand.

Accept only when all three are confirmed:

1. **The Jul 29 record is accurate on this point.** It is a Gemini paraphrase carrying its own disclaimer, and unlike the three-tier hierarchy — corroborated by the Workshop 4 transcript — the ownership shift rests on that summary alone.
2. **Salesforce carries the whole catalogue, including enum keys.** `portfolio_provider` holds one of `orion` / `investnet` / `none` ([data-model.md](/03-data/data-model/) §2.3), not an on/off. A payload that lists only enabled keys cannot express it, and that is the concrete test of whether the catalogue has actually moved.
3. **Firm and book edits mark every affected household dirty.** Middleware no longer reads those tables and cannot infer the fan-out of a book-level change, so cache invalidation depends on Salesforce reporting it.

Consequences — [03-configuration/05-contracts/resolution.md](/05-specs/03-configuration/05-contracts/resolution/) has already been reassigned (package 1.0.2) and is deliberately **ahead of this ADR**: §2 is split into §2.1 Salesforce and §2.2 middleware, and the file states in its own text that the split is agreed-in-meeting and not ratified. If this ADR is rejected, that contract reverts to a single middleware-side algorithm — the algorithm itself is unaffected either way, which is what makes running ahead safe here.

The advisor tier is the load-bearing part and the one most at risk of being dropped in implementation: without it, ADR-014 points 2 and 4 have no carrier, and a household moving to a new primary advisor cannot pick up that advisor's defaults.

**Implementation status — Callaway has built a two-tier model (14 Aug), and it does not yet satisfy this ADR.** As described by Callaway: a parent picklist **Mobile User Profile** on the Person Account selects a feature set, a dependent multi-select **Mobile Features** moves individual features from Available to Chosen, and both write up to the Household — so the effective level is the household. Globally, a custom setting **Mobile Features MASTER SWITCH** carries one checkbox per feature; turning a feature off there turns it off for every user regardless of what was chosen.

The **mask semantics are right**: the master switch wins when off, which is the trailing-mask behaviour this ADR describes. Three gaps stand between that and acceptance:

1. **The advisor tier is absent.** The model has a household level and a global level, and nothing in between. This is exactly the risk named in the paragraph above, now realised: Brandon's own Jul 29 example — switching a firm between Orion and Black Diamond portfolio accounting — has no carrier in a two-tier model, and ADR-014 points 2 and 4 have none either.
2. **Condition 2 now has evidence, and it fails.** A checkbox and an Available/Chosen multi-select are both boolean. `portfolio_provider` holds one of `orion` / `investnet` / `none` ([data-model.md](/03-data/data-model/) §2.3). A boolean carrier cannot express it, so the catalogue has not moved in the sense this ADR requires.
3. **Feature identity is by label, not key.** Callaway's instruction is that every active value in the **Mobile Features** picklist "should have a matching checkbox field" on the master switch — matched by name. Callaway's own mobile API design document preferred `featureKeys` *"since labels may be renamed over time"*, and `featureKeys` was removed from the resource contract on 14 Aug rather than implemented. Renaming a picklist value now silently desynchronises the two tiers, and the org currently answers `Feature 1` … `Feature 5`, none of which is in the CFG-04 catalogue.

None of the three is a reason to reject the direction.

**Accepted 2026-08-27.** OnePoint confirmed that Salesforce provides the flags, and the wire shape is now evidenced rather than inferred: the resource returns `enabledFeatures` — a list of enabled feature names resolved **per household** — alongside `accountId` and `accountName`, with `enabledFeatures: []` a valid answer. `featureKeys` does not appear in the 26 Aug design at all.

That resolves the first two gaps as **contract** questions:

1. **The advisor tier no longer blocks acceptance.** Only the resolved map crosses the wire, so how Salesforce tiers the merge internally is invisible to middleware. It remains a Callaway design requirement — without it [ADR-014](#adr-014--feature-configuration-hierarchy) points 2 and 4 have no carrier — but it is no longer a condition on this ADR.
2. **The enum is still not expressible, and acceptance does not pretend otherwise.** `portfolio_provider` holds one of `orion` / `investnet` / `none`, and `enabledFeatures` is a boolean vocabulary. Middleware excludes it from the boolean catalogue for exactly that reason, so it travels by neither the list nor the platform mask. This is **harmless while Orion is the only provider** — which is why it does not block acceptance — and blocking the moment a second one appears. Carrier owed jointly by Callaway and Neopix.

**The third gap is now the primary risk and is open.** Feature identity is by label: the sandbox answers `Feature 1` … `Feature 5`, none of which is in the [CFG-04](/05-specs/03-configuration/02-specify/) catalogue, and absence from `enabledFeatures` is the only expression of *off*. A renamed or mistyped picklist value therefore reads as a disabled feature rather than an error, silently. Translation itself is **implemented** in middleware — a name is accepted as itself or with the `_enabled` suffix restored, matched case-insensitively, and an unmapped name is logged rather than guessed. What is missing is upstream: the picklist values must be the catalogue's own names before a live org resolves to anything. Tracked in [status.md](/04-integrations/status/).

Acceptance condition 3 above — firm and book edits marking every affected household dirty — also stands as a Callaway build item, since middleware no longer reads those tables and cannot infer the fan-out of a book-level change.

---



### ADR-050 — Identifying client fields removed from the mobile surface


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-08-13                       |
| Owners | OnePoint, Callaway, Neopix       |
| Tags | security, data, profile          |


Context — A security review on 2026-08-13 (workshop 12) looked at what the middleware stores about a
client and asked which of it earns its place. Three fields were named: **surname**, **date of birth**
and **SSN last-4**. The reasoning is breach blast radius, not display preference — "Christopher,
$2.7M" is weak linkage, "Christopher Campfield, born 16/03/1983, SSN ••••4135, $2.7M" identifies a
person and everything about their money.

Decision — Surname, date of birth and SSN are **not held by middleware and not shown in the app**.
Clients are addressed by first name, or by preferred name when one is set. The avatar carries a single
initial. Callaway removed `lastName`, `fullName` and `dateOfBirth` from `/accounts/v1/person-details`
the same evening; middleware stops consuming `ssnLast4`.

**`fullName` goes with the surname.** Removing one and keeping the other relocates the value rather
than dropping it, and the field that survives is the one nobody is watching.

Consequences — [C-06](/05-specs/02-users/02-specify/) loses date of birth and SSN from its field
table and shows a first name; [C-07](/05-specs/02-users/02-specify/) can no longer propose them;
[C-08](/05-specs/02-users/02-specify/) stops evaluating birthdate as a missing required field, since
a field the client cannot see cannot be reported as missing. [data-model.md](/03-data/data-model/)
§1.2 drops `last_name`, `full_name`, `date_of_birth` and `ssn_last4`; `avatar_initials` narrows to one
letter. E02 [openapi.yaml](/05-specs/02-users/05-contracts/openapi/) drops the three response
fields and rejects them on the proposal request.

**Removing `ssn_last4` also removes a read of the full value.** Callaway's resource derived it by
truncating `FinServ__TaxId__pc` — the whole Tax Id — inside Apex, so nothing in the call path reads a
full SSN once the field is gone. That is a stronger outcome than encrypting it, and it answers the
question Callaway raised in the same session.

**What this does not reach.** The surname remains in data middleware holds for other reasons, and those
are display labels that cannot be stripped without making accounts unrecognisable: `Account.Name` on
the household ("Anthony & Jennifer Rizzo") and `FinServ__FinancialAccount__c.Name` on every account
("Anthony Rizzo - IRA"). It is also held by the identity provider as `family_name` and is usually
inside `PersonEmail`, which is the login username ([ADR-007](#adr-007--okta-invite-via-middleware)).
The decision reduces what is held on the profile; it does not make the surname absent from the system,
and claiming otherwise would be worse than not claiming it. Encryption at rest — not yet specified
anywhere in this bundle — is what would address the remainder.

---



### ADR-051 — Profile-edit review as a Salesforce Task in a Queue


|            |                                  |
| ---------- | -------------------------------- |
| Status | Proposed                         |
| Date | 2026-08-13                       |
| Owners | Callaway, OnePoint, Neopix       |
| Tags | profile, salesforce, review      |


Context — [ADR-022](#adr-022--phase-1-explicit-exclusions) established that clients never write Person Account
fields directly: an edit becomes a proposal that staff approve or reject. **A-09**, **C-07** and **C-25** all
specify the carrier as a custom object, `Mobile_Profile_Proposal__c`, holding field diffs, the submitter,
`submitted_at`, a readable status, and the decision event that feeds the client's alert.

The security review of 13 August (workshop 12, external resource) agreed a different carrier: middleware calls
a Salesforce REST API that creates a **standard Task**, marked pending and routed to a **Queue**. The
motivation was to avoid deploying and maintaining a custom object and its review screen when Salesforce
already has a work-assignment primitive that advisors use daily, with queue routing, ownership and reporting
for free.

The **principle is unchanged** — review before write, no direct client write — so this narrows the carrier
only. Nothing in ADR-022 moves.

Decision (proposed) — The profile-edit proposal is carried by a standard Salesforce **Task** assigned to a
Queue, replacing `Mobile_Profile_Proposal__c`. Middleware creates the Task, reads its status, and records the
decision; the review surface is the standard Task list rather than a bespoke LWC.

Accept only when the Task can answer everything the custom object was specified to answer. A Task is not a
neutral container — it has a subject, a description, a status and an owner — and the six below are what
**A-09** and **C-25** actually require:

1. **Field diffs**, structured enough that a reviewer sees old and new per field, and structured enough that
   approval can write them back. A free-text description satisfies the first and not the second.
2. **Submitter and `submitted_at`**, distinguishable from the Task's own audit fields — the client is not a
   Salesforce User, so `CreatedById` is the integration user, not the person who asked.
3. **A readable status** middleware can poll or receive, mapping to the `pending` / `approved` / `rejected` /
   `superseded` set **C-25** serves to the client. Task's stock status picklist has no `superseded`.
4. **Approver identity and decision timestamp**, per A-09's audit clause.
5. **The decision event** that drives `profile_proposal_decided` (**AR-07** / **C-25**). Queue-owned records
   change hands without a decision being made, so "owner changed" is not a decision signal.
6. **Supersede semantics.** **C-07** requires a new proposal to supersede a prior pending one for the same
   Person Account. Two open Tasks in a queue are two pieces of work; nothing in the primitive says one voids
   the other.

Consequences — If accepted: **A-09** and [05-contracts/salesforce.md](/05-specs/02-users/05-contracts/salesforce/)
change carrier; **C-07** and **C-25** keep their behaviour and lose the object name;
[data-model.md](/03-data/data-model/) drops the custom object. The middleware `profile_proposals` table is
unaffected — middleware keeps its own row as the client-facing source for **C-25** and mirrors the decision.

If rejected, `Mobile_Profile_Proposal__c` stands as specified and needs deploying.

**Build against `Mobile_Profile_Proposal__c` until this is accepted.** Proposal creation is a single port
method on the middleware side, so the carrier is an adapter concern; the six requirements above are the design
work, and they belong to Callaway.

---



### ADR-052 — Invitation link is an opaque token exchanged at click time


|            |                                  |
| ---------- | -------------------------------- |
| Status | **Accepted**                     |
| Date | 2026-08-17 · accepted 2026-08-21 |
| Owners | Neopix, Callaway, OnePoint       |
| Tags | identity, security, invite       |


Context — **C-01** specifies the invitation entry point as `https://{mobile-host}/invite/{token}`. The bundle
has never said what `{token}` *is*, and the implementation reads it as the identity provider's one-time
set-password URL, percent-encoded into the path. Where the App Link host is unconfigured — which is every
environment today — the provider URL is sent bare.

That reading was adequate while middleware both minted and sent the message, because the credential never left
the process that created it. Two changes make it inadequate:

- **[ADR-048](#adr-048--invitation-and-system-email-delivered-by-salesforce) moves dispatch to Salesforce.**
  The link must then be handed to the CRM and merged into a template.
  [data-model.md](/03-data/data-model/) data classification places secrets in "never" for Salesforce
  persistence and logs, which is ADR-048's third and unresolved acceptance condition.
- **Callaway's quick action can save an invitation without sending it** (14 Aug). Minting and dispatch are now
  separated in time by an arbitrary interval.

There is also a standing contradiction the current reading cannot resolve. **A-01** states *"Invitations do not
expire."* A provider set-password ticket does expire, and the message middleware sends says so in its own body:
*"If it has expired, ask your advisor to send a new invitation."* The specification and the artifact disagree,
and the artifact is winning.

Decision — `{token}` is an **opaque, single-use, non-expiring token minted and stored by
middleware**, with no cryptographic relationship to any provider credential. It is returned from
`POST /api/v1/invites` for Salesforce to merge, and it is exchanged for a **freshly minted** provider
set-password link **when the client clicks it**, not when the invitation is created.

Three properties follow, and they are the reason for the decision rather than side effects of it:

1. **No provider credential reaches Salesforce.** The token names an invitation; it is not a set-password
   ticket and bears no cryptographic relationship to one. ADR-048's condition 3 stops being an exception to
   grant and becomes a condition that no longer applies.

   *Narrowed on acceptance.* The defensible claim is precise: what reaches Salesforce is **revocable by
   middleware, single-use, non-expiring, and contains no provider material** — none of which is true of a
   set-password ticket. The broader claim that *no credential of any kind* reaches the CRM is an
   over-statement and is not made here: possession of the token permits activation, so it is classified and
   handled as a secret. That is why the Salesforce field carrying it is excluded from field history and
   reports, and why the token is never logged.
2. **"Invitations do not expire" becomes implementable.** The stored token carries no expiry; the provider
   ticket is created at click time and lives only for the moments the client is using it. A-01 and the
   artifact agree again.
3. **Save-now-send-later is safe** — and so is a forwarded email, a delayed queue, or an advisor who previews
   on Monday and sends on Thursday.

Revocation stays where **A-10** and **A-07** already put it: cancelling an invitation or removing access
invalidates the token in middleware, which is what makes C-01's *"a malformed, unknown, cancelled, or removed
token cannot complete sign-up"* enforceable without depending on the identity provider having deleted
anything.

Consequences — Adds a token to the middleware invite record and one exchange endpoint; adds the token to the
`POST /api/v1/invites` response and to the invite write-back so a Salesforce template can merge it. The email
composition path is retained for the fallback case and stops being the only way a client can be reached.

The exchange endpoint is **unauthenticated by necessity** — the client has no session yet — so it carries the
protections of any credential-redemption route: single use, constant-time lookup, rate limiting per token and
per source, and no distinction in the response between an unknown token and a spent one, per NFR-07.

**"Single-use" defined, on acceptance.** The term was load-bearing and undefined, and the obvious reading is
wrong in a way that breaks invitations in the field:

- **Opening the link does not spend the token.** Corporate mail scanners fetch URLs before a person sees
  them; a token spent by a scanner kills the invitation in transit, and the client is told their invitation
  is invalid before they have touched it.
- **The token is spent when the password is successfully set**, not at redemption.
- **Redemption is idempotent within a 15-minute window.** A client who loses signal, closes the app, or
  returns to the mail can resume without asking an advisor for a new invitation.
- Revoked by resend, cancel, remove-access, and successful acceptance — whichever comes first.
- **No expiry**, which is what makes A-01's *"invitations do not expire"* true rather than aspirational.

**One mechanism, both purposes.** The same token record serves the invitation and the password-reset link,
distinguished by a purpose field. A second mechanism for reset would duplicate the revocation rules, the
rate limits and the redemption route, and the two would drift.

This does not change **who sends** the message, which is ADR-048's question and independent of this one.

Storage: the token is held **hashed**. The plaintext is returned once, in the response that Salesforce merges,
and is not reproducible afterwards from anything middleware holds.

*Amended 2026-11-18 — the token travels in the URL fragment.* The link is
`https://{mobile-host}/invite/#{token}`, and the reset link `https://{mobile-host}/reset/#{token}`. A token in
the path reaches the link host and can end up in its request logs; a fragment never leaves the device. The
`/invite/` and `/reset/` paths stay, so the iOS and Android app associations and the link host's fallback routes
still match. The token, its storage and its rules are unchanged, and so is Salesforce's part: it merges the URL
as given. From this date every `/invite/{token}` and `/reset/{token}` in the bundle is read this way. The app
accepts only the fragment form.

---



### ADR-053 — The invite call is synchronous


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-08-21                       |
| Owners | Neopix, Callaway                 |
| Tags | identity, integration, invite    |


Context — `POST /api/v1/invites` answers **202** and provisions on a background worker. That shape was correct
while middleware also sent the message: nothing downstream needed the result, and the advisor's click did not
have to wait on the identity provider.

[ADR-048](#adr-048--invitation-and-system-email-delivered-by-salesforce) removes that condition. Salesforce now
needs the **link** in order to send anything, and a `202` carries no link. Two ways out were available: a
second call-back from middleware once provisioning completes, or answering the original call with the finished
result.

Callaway's quick action also **saves without sending** (14 Aug). Under an asynchronous shape the link would
have to be written to the Person Account at some later moment and read at send time, which is exactly the
minting/dispatch gap [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) was
written to close.

Decision — `POST /api/v1/invites` **completes provisioning and answers `200`** with the invite id, the identity
subject, and the finished App Link. The same applies to `POST /api/v1/invites/{id}/resend` and
`POST /api/v1/portal/reset-password`, which return the newly minted link in their responses.

The advisor waits on one identity-provider call, not on two systems, because the CRM read is no longer on the
path — the person's details arrive in the request body, and the identity graph is projected afterwards
([ADR-054](#adr-054--the-identity-graph-is-projected-after-the-invite)).

**A refusal means nothing happened.** `400`, `409` and `429` leave no identity, no token, and no invite record
to reconcile. `409 invite_open` is not a retry signal — it is the instruction to use resend.

`Idempotency-Key` becomes **required** on create rather than optional. A blocking call-out that times out on
Callaway's side and retries must not produce a second identity, and under a synchronous shape a timeout is a
realistic outcome rather than a theoretical one.

Consequences — Changes the declared status of three routes in
[openapi.yaml](/05-specs/02-users/05-contracts/openapi/) from `202` to `200` and adds `idpSubject` and
the link to their responses. **A-01** loses the `syncing` status on the invite path — the message is only sent
once the invite is `sent`, so `syncing` is never observed by anyone; it remains in the enum and the Salesforce
picklist for existing records. **C-19** must be rewritten accordingly, per ADR-054.

Open with Callaway, and a build constraint rather than a condition on this decision: whether a blocking
call-out is acceptable, and what their per-call-out timeout is. Apex **Continuation** releases their thread and
changes nothing on our side.

---



### ADR-054 — The identity graph is projected after the invite


|            |                                  |
| ---------- | -------------------------------- |
| Status | Accepted                         |
| Date | 2026-08-21                       |
| Owners | Neopix                           |
| Tags | identity, data, sync             |


Context — **A-01** has middleware read the CRM identity tree — Person Account, parent Account, child household
Accounts, related Financial Accounts — during the invite. Creating an identity needs only an email address and
a first name. The rest of that read exists to fill the client's household, which nobody looks at until the
client has set a password and opened the app.

Keeping it on the invite path costs twice: it puts a multi-object Salesforce read inside the advisor's click,
and it makes the invitation depend on our org credentials — which are themselves an open item with Callaway.

Decision — The invite creates the identity, the invite record, the token, and an **empty client account
wrapper**. The CRM graph is **projected afterwards** by the **S-01** sync pass, which claims rows oldest-first
by last-synced timestamp, so a client invited seconds ago is first in the queue. A projection is additionally
**enqueued immediately after the invite response**, off the request path; the periodic worker remains the
safety net rather than the primary mechanism.

The empty wrapper is not incidental — the projection returns immediately when it is absent, so without it the
graph could never be filled later.

**Readiness must be earned, not stamped.** Middleware currently sets the last-synced timestamp when the client
record is created, which makes `/me` report ready with no household and an empty account name — the empty Home
that **C-19** exists to prevent. The timestamp is set only when a projection actually completes.

Consequences — **C-19** is rewritten: readiness means *the first CRM projection has completed*, not *the invite
is in `syncing`*. That trigger cannot occur under [ADR-053](#adr-053--the-invite-call-is-synchronous) and its
Salesforce sentence is removed.

**A-01** loses the identity-tree read from its expected behaviour;
[data-model.md](/03-data/data-model/) §1.3 moves steps 1–5 to S-01.

Stated rather than hidden: while a client waits for the projection, Salesforce shows `accepted` / `active`, so
an advisor cannot see that it is outstanding. Failures surface to support through **SP-01**'s sync-job record.
Advisor-side visibility would be a second write-back field and a separate decision.

The invite path no longer requires our Salesforce **read** credentials. They become a dependency of the
projection — and therefore of the client reaching Home, not of the invitation being sent.

---



## Operational tracking

Pending deliverables (not ADRs) live only in **[04-integrations/status.md](/04-integrations/status/)**. Do not duplicate blocker tables here.

Closed at discovery lock (2026-07-17): ADR-001–046 Accepted; Tier B/C out of Neopix V1 SOW; nav shell = Figma freeze; biometrics / push / multi-HH switcher / expense edit / nickname / manual account / MFA = Won't this delivery.  
Post-lock Accepted: ADR-047 (advisor preview web surface); ADR-050 (identifying fields removed); and, on 2026-08-21, the invitation and reset set —
ADR-048 (both client-facing messages delivered by Salesforce; middleware never dispatches mail),
ADR-052 (the link is an opaque middleware token exchanged at click time, one mechanism for invite and reset),
ADR-053 (the invite call is synchronous and returns the finished link),
ADR-054 (the identity graph is projected after the invite, not during it).
ADR-007 is **Superseded** by that set — its "sends email" clause and its implicit provider-link reading are replaced; everything else in it stands.

Two conditions on ADR-048 remain outstanding with Callaway and are tracked in [status.md](/04-integrations/status/): compliance sign-off covering **both** messages, and confirmation that a Salesforce template can carry the C-01 App Link. Building proceeds; sending real client mail does not.

Still Proposed, not safe to build from:
ADR-049 (feature-flag resolution moves to Salesforce — the two-tier model built on 14 Aug has no advisor tier, cannot express enum keys, and matches features by label);
ADR-051 (profile-edit review as a Salesforce Task in a Queue — pending six carrier requirements Callaway must answer).

---



## Client survey context

Workshop 3 survey → V1 mapping is summarized in [prd.md](/product/prd/) (product map + out of scope). Raw workshop notes remain **external resources** (source trail).

---



### ADR-055 — Auth0 is the client identity provider


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-08-27       |
| Owners | Neopix, OnePoint |
| Tags | identity         |


Context — [ADR-007](#adr-007--okta-invite-via-middleware) (2026-06-30) named **Okta** as the client
IdP, and the bundle has said so throughout. The subscription request sent to OnePoint on 10 August
asks for **Auth0** — three tenants, a custom login hostname, and the applications and Actions inside
them. Nothing recorded the change, so the package went on describing a provider that was no longer
the one being contracted.

Decision — **Auth0** (Okta Customer Identity Cloud) is the client identity provider. It holds client
identities; middleware validates the tokens it issues and calls it to create, enable, disable and
remove accounts.

Three specifics, because they are what the E02 stories actually depend on:

1. **The stored subject** is the Auth0 `user_id` (e.g. `auth0|abc123`), held as `ClientUser.idp_subject`.
2. **The set-password link** is minted through the Management API and **returned to middleware**, not
   mailed by the provider. That is what makes [ADR-048](#adr-048--invitation-and-system-email-delivered-by-salesforce)
   and [ADR-052](#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) implementable:
   Salesforce sends the message and the link inside it is a middleware token.
3. **Accounts are scoped to one database connection.** Creation places the account there and the
   users-by-email lookup ignores anything outside it — which is what makes the duplicate-invite
   behaviour in **C-04** well defined.

**This is a naming and contract decision, not a migration.** Identity sits behind a port with a
provider selected by configuration (`IdentityProvider`), so going live is a config value, not a
release. Okta remains a selectable adapter; it is no longer the default or the documented target.

**`Okta_User_Id__c` keeps its name.** It is a deployed Salesforce field at Callaway holding the value
this ADR calls the IdP subject. Renaming it is their change order and buys nothing here — the name is
historical, the contents are correct. Read every occurrence as *the IdP subject*.

Consequences — [04-integrations/auth0.md](/04-integrations/auth0/) (renamed from `okta.md`);
[02-users specify](/05-specs/02-users/02-specify/) A-01, A-02, A-05, C-01, C-04, C-09;
[ADR-046](#adr-046--mfa-off-for-this-delivery-client-mobile) MFA-off is an Auth0 tenant policy;
[ADR-007](#adr-007--okta-invite-via-middleware) clause table.

---

### ADR-056 — Scheduling moves to V2


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-08-27       |
| Owners | Neopix, OnePoint |
| Tags | scheduling       |


Context — [ADR-034](#adr-034--calendly-depth-in-v1) made a provider-agnostic scheduling deep-link part
of V1 with Calendly as the adapter. The calendar provider was never finalised. The pack, the specs
index and the status tracker had all moved scheduling to V2 and marked **MT-03** *Won't*, while
ADR-034 remained Accepted and read *"Calendly is the V1 adapter"* — so the highest-precedence record
said one thing and every document below it said another.

Decision — **Scheduling is V2.** **MT-03** is *Won't* for this delivery; Your Team covers **Call** and
**Email** only. The `team_scheduling` flag stays in the CFG-04 catalogue, platform-false, so the
capability can be switched on without a catalogue change when it ships.

The design in ADR-034 is unchanged and is not being reopened: a provider-agnostic HTTPS booking URL,
meeting type configured in the provider rather than in app logic, and **Schedule** hidden when a member
has no scheduling ability. [scheduling.md](/05-specs/05-my-team/05-contracts/scheduling/) remains
the contract for the day it is built. This ADR moves the date, not the shape.

**Why record it rather than quietly leave MT-03 Won't:** a Won't needs an ADR or a reason
([05-specs/README.md](/05-specs/readme/)), and "the provider is not finalised" was recorded only in
prose that contradicted an Accepted ADR. A reader following precedence would have built it.

Consequences — [ADR-034](#adr-034--calendly-depth-in-v1) Superseded;
[05-my-team/02-specify.md](/05-specs/05-my-team/02-specify/) **MT-03**;
[status.md](/04-integrations/status/) calendar row; P2-03 in the Phase 2 table already carries
scheduling in full.

---

### ADR-057 — Salesforce sync by change log


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-08-27       |
| Owners | Neopix, Callaway |
| Tags | integration, salesforce |


Context — **S-01** syncs Person Account identity *"on a schedule and on CRM events"*, implemented as a
least-recently-synced batch, and middleware writes back to Salesforce per event. The Jul 29 Salesforce
sync workshop replaced full dumps with a **dirty-entity change log**: a persistent record of what
changed, queried for the delta since the last sync. Nothing recorded the decision, so S-01 went on
describing the batch.

Decision — **SF → MW moves to a change log. MW → SF stays a push.**

- **SF → MW.** Salesforce maintains a log of changed User and Client Account records. Middleware
  queries only what changed since its last successful sync, rather than re-reading a batch.
- **MW → SF.** Middleware **pushes each change as it happens** to the Apex REST resources Callaway
  exposes — invite status, mobile status, last login, IdP subject, legal acceptance, and the
  client's proposed profile values. Only the changed fields travel; there is no periodic pull.

**Amended 2026-09-01.** This ADR was written on 2026-08-27 saying *both* directions move to a log,
with Salesforce pulling ours periodically. That half was never agreed with the party who would have
had to build the puller, and it was contradicted before the ADR existed. Evan Matthews, 2026-07-29:
*"obviously I'll still build a Rest Resource endpoint to POST to for updates coming from the
middleware layer"*; and again on 2026-08-14, *"this will be the middleware collecting client update
info, then calling the Salesforce REST api to generate a Task record."* Callaway's design has always
been that middleware pushes and Salesforce receives.

Building a pull-log against that would have produced a log with no reader, and would not have let us
retire the per-event write — that write is what actually delivers. The push already carries only what
changed, which is the property the log was wanted for. Corrected here rather than in the code because
the code was never wrong: it implements what was agreed in the channel, and this ADR did not.

The **field ownership split is unchanged**: Salesforce owns core profile detail, middleware owns
invite status and mobile-specific data. This ADR changes how a change travels, not who may make it.

**One documented exception: the profile-proposal decision stays a direct call.** Salesforce posts it to
`POST /api/v1/profile/proposals/{proposalId}/decision` on completion. The client is sitting on a
`pending_review` state in the app while they wait, and routing that through a pull would add up to a
full cycle of delay to something the client is actively watching. Raised with Callaway on 2026-08-17
and agreed. A change log is right for state that reconciles; it is wrong for an outcome someone is
waiting on.

**Why a log rather than native Change Data Capture:** CDC has limitations Callaway has hit before, and
a persistent log is inspectable and replayable after an outage — a consumer that was down re-reads from
its last position instead of losing the window. A real-time connection is the thing most likely to fail
and the hardest to prove it has.

**Implementation status — SF → MW built 2026-09-01; MW → SF built and always was.**

*SF → MW.* Middleware polls `GET /services/apexrest/mobile/v1/changelog?since={cursor}` on the
identity worker cycle, applies only the named Person Accounts, and advances its stored position only
when the whole page applied — a failed record holds the cursor so the next pass retries the window.
No stored position falls back to a full read and never to the head of the log. **The route, the
`since` parameter and the cadence were agreed with Callaway on 2026-08-20/21; the response body was
not**, so the adapter reads several plausible shapes and warns when it recognises none. Confirm the
payload with Callaway and narrow it. Not yet exercised against a live endpoint.

*MW → SF.* Five push paths, each carrying only what changed: invite result, mobile status, last
mobile login, legal acceptance, and the client's profile proposal. Every field in **S-01**'s MW → SF
list is covered.

The cadence is the one gap between agreement and deployment: the agreed poll is roughly once a
minute and the identity worker ticks every five. Five was the stated fallback in the same thread, so
it is a legal rate — but reaching the agreed one means giving the change-log poll its own timer,
since the team and configuration passes on that cycle have no reason to run every minute.

Consequences — [02-users/02-specify.md](/05-specs/02-users/02-specify/) **S-01** and **C-19**
(the batch claim becomes a delta query); [04-integrations/salesforce.md](/04-integrations/salesforce/);
Callaway owns the SF-side log; there is no MW-side log to own. Tracked in
[status.md](/04-integrations/status/).

---

### ADR-058 — Preview projects the household before the invite


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-09-01       |
| Owners | Neopix, Callaway, OnePoint |
| Tags | configuration, identity, salesforce |


Context — [ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface) and **CFG-02**
built preview for an advisor who has changed a household's flags and wants to see the result. That
story assumes an existing client: invited, projected, already using the app.

OnePoint asked for something else — an advisor wants to **verify a client's data before activating
them**, and Callaway confirmed the requirement as *"viewable before the client IDP is setup"*. Same
screen, different job. Nothing in middleware exists before an invite: `preview-session` looks the
household up and answers `404` when there is no row, because the invite is what creates one.

This is not a regression from [ADR-054](#adr-054--the-identity-graph-is-projected-after-the-invite).
Before that ADR the CRM read happened *during* the invite rather than after it; the invite was the
trigger either way. **Pre-invite preview was never designed, in either arrangement.**

Decision — **Preview projects the household. The invite provisions the identity. They are separate.**

`preview-session` no longer requires an existing row. When none exists it creates the client wrapper
and projects the household from Salesforce, then issues the session as it does today. It does **not**
create an Auth0 identity and it does **not** send mail — both belong to the invite.

Four rules make it safe:

1. **Preview never stamps readiness.** ADR-054 established that readiness is *earned* — middleware once
   set the timestamp at record creation, and `/me` reported ready with an empty household. A preview
   projection setting `last_synced_at` is that same bug: an invited client would skip the **C-19** wait
   and land on whatever preview left behind. Only a post-invite projection stamps it.
2. **Every preview refreshes.** The advisor's loop is *preview → spot something wrong → fix it in
   Salesforce → preview again*, possibly many times. A preview serving what the last one cached is
   wrong precisely when it matters most. Refresh is synchronous — not "the worker will catch up".
3. **The invite is idempotent.** It creates what is missing and no more. A household previewed ten
   times and then invited gets an identity and a mail, not a second client record.
4. **Preview reads the same projections the client will.** No parallel read path. A preview that
   verified through different code than the client uses would be a preview that cannot verify — which
   is the entire purpose.

**The client row exists before the client is invited.** That is the cost, and it is deliberate: the
alternative is a second read path, and the alternative to *that* is holding every OnePoint client in
middleware whether or not they will ever be offered the app. The row carries the existing
`not_invited` status — **no new state was added**. That value is already in the contract enum
(`not_invited | invited | active | disabled | removed`), and access already gates on *active*, so a
previewed row resolves for nobody at `/me` without a new check. It reads as neither active nor a
pending invitation to anyone working a Salesforce queue.

`not_invited` does not distinguish *previewed* from *never touched* — both carry it. That is
deliberate: a status says what the client may do, not what staff have done. If an advisor needs to
see that a household has been previewed, a preview timestamp answers it without overloading the
lifecycle.

Scope — **`/me` and `/home` only**, per ADR-047's pilot minimum, and **narrower than it sounds**.

Preview is **household-scoped and carries no person**. The token identifies an account and a
household; `/me` answers with the household's display name and the effective flags. There is no
client name, no greeting and no profile in a preview — those are read from a `ClientUser`, and a
preview session deliberately has none.

So this delivery lets an advisor verify **which household, and which features are on for it**. It does
**not** show the client's own details, and it does not show the account list — that needs the
`financial-accounts` resource Callaway published on 26 Aug and middleware does not yet consume.

Stated plainly because "verify the client's data before activating them" naturally reads as *their
name and their accounts*, and this delivery shows neither. Whether that is enough for the pilot is
OnePoint's call, and it should be made knowing this rather than at the demo.

`sfPersonAccountId` on the request is therefore **not** a choice of whose details are rendered —
nothing renders them. It is the key the household is projected from when no client row exists.

Consequences — [CFG-02](/05-specs/03-configuration/02-specify/); **A-01** gains "the wrapper may
already exist"; [data-model.md](/03-data/data-model/) §1.3 gains a pre-invite state;
`PreviewSessionRequest` carries the person and household Account Ids. **Not the parent** — middleware
derives it from the client graph it already reads, and a contract that asks for a field it ignores is
one nobody can reason about six months later. The web preview client is the mobile team's;
[status.md](/04-integrations/status/) tracks the Salesforce-side record-state agreement.

---

### ADR-059 — Account numbers are masked to three digits


|            |                  |
| ---------- | ---------------- |
| Status | Accepted         |
| Date | 2026-09-01 (decided 2026-08-13) |
| Owners | Neopix, Callaway, OnePoint |
| Tags | security, data, portfolio |


Context — The 13 August security review asked for account numbers to be masked **more aggressively**:
three digits rather than four. It was recorded as an action on Callaway to change the resource, and
never promoted into an ADR. Meanwhile the resource still returns four (`****6789`, 26 Aug design) and
[data-model.md](/03-data/data-model/) §3.4 documents four. So the built behaviour and the security
decision have disagreed for three weeks with nobody holding both facts at once.

Decision — **Three digits, and middleware enforces it rather than depending on the source.**
`account_number_masked` renders as `***789`. Middleware truncates whatever the resource sends: given
four digits it keeps the last three, and it never widens a mask it receives.

**Enforced at our end deliberately.** Asking Callaway to change the resource makes the guarantee
theirs to hold on every future field, release and adapter; doing it here makes it a property of what
the client can be shown. Both is better than either — they should still narrow it — but only one of
the two is ours to be sure of.

**The full number is never a display value.** It stays server-side, where
[data-model.md](/03-data/data-model/) §3.4 already puts it, and is what Orion/eMoney de-duplication
matches on. The review noted that a shorter mask weakens cross-source matching *on the masked value* —
worth recording that this does not bite, because nothing matches on it: dedup uses the full number.
That caveat would have mattered if matching had ever moved to the masked field, which the Orion change
order makes a live question and the data model already answers.

**Cheapest possible moment.** Nothing implements masking today — `financial-accounts` is designed and
unconsumed — so this costs a line in a spec now and a client-visible change later.

Consequences — [data-model.md](/03-data/data-model/) §3.4;
[07-portfolio openapi](/05-specs/07-portfolio/05-contracts/openapi/) `accountNumberMasked`;
[04-integrations/salesforce.md](/04-integrations/salesforce/) §6.2. Callaway to narrow the resource
when convenient; middleware does not wait for it.

---



### ADR-060 — Net worth is composed from the figures the resource returns


|            |                            |
| ---------- | -------------------------- |
| Status | **Proposed**               |
| Date | 2026-09-02                 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | data, planning             |


> **Proposed for supersession 2026-10-21 by [ADR-071](#adr-071--net-worth-is-calculated-in-salesforce) (Proposed), whole.** Its blocker — does `Total_Assets__c` include the Orion-managed book? — was answered by Salesforce computing the composition itself: `householdNetWorth` is Orion AUM plus eMoney's net worth less the accounts marked `managed_in_orion`. Read below as the record of why middleware withheld the figure, not as the rule, once ADR-071 is Accepted.

Context — [ADR-038](#adr-038--net-worth-calculation) fixed the composition as `Σ Orion managed accounts + Σ eMoney held-away / external accounts + insurance cash value + home value − eMoney liabilities`. That formula assumes middleware receives eMoney assets **as accounts it can sum**. The Salesforce resource as actually built does not return them that way:

- `financialPlanning.plan` carries `total_assets`, `total_liabilities` and `net_worth` as **plan-level eMoney aggregates**. There is no decomposition.
- There is **no linked-account array anywhere in the contract** — see [ADR-061](#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce).
- The Orion half arrives as `portfolio.managedHouseholdValue`, a household rollup, not a set of accounts.
- `insurance_cash_value` and `home_real_estate_value` are serialized `null` pending metadata creation.

The exposure this creates is specific and client-visible. eMoney can aggregate Orion-managed accounts, so `total_assets` **may already contain the managed book**. Adding `managedHouseholdValue` to it would double-count the entire AUM — the client opens the app to a net worth inflated by the size of their portfolio, and it reads as a number rather than as a bug. Nothing in the contract states which case holds.

Decision —

1. Net worth is computed from **named terms with declared provenance**, not from an expression over an assumed account set. Each term records which resource field it came from.
2. The relationship between `plan.total_assets` and `portfolio.managedHouseholdValue` is an **explicit strategy**, not an assumption inlined in an expression. Three values:

   | Strategy | Composition |
   |---|---|
   | `emoney_includes_managed` | `total_assets + insurance + home − total_liabilities` |
   | `emoney_excludes_managed` | `managedHouseholdValue + total_assets + insurance + home − total_liabilities` |
   | `unknown` | — |

3. **The default is `unknown`, and `unknown` omits `netWorth`, `totalAssets` and `totalLiabilities` rather than serving a figure.** This is [PL-02](/05-specs/08-planning/02-specify/#pl-02--see-net-worth)'s own rule ("required inputs missing — retryable error; values are not invented") and [AGENTS.md](/agents/) hard constraint 4. A missing net worth is a visible gap; a double-counted one is not.
4. `plan.net_worth` is read for **reconciliation only** — compared against the computed value, logged when it diverges beyond a threshold, and never served. This preserves ADR-038's binding intent while giving the divergence somewhere to surface.
5. Insurance cash value and home / real-estate value enter the sum as soon as they are non-null ([ADR-043](#adr-043--real-estate--zillow-home-value)). Their absence does not block net worth — they are additive terms, not required inputs.

**Blocker, and the ask on Callaway.** One question resolves the strategy: *does `FinancialPlan.Total_Assets__c` include the Orion-managed accounts that also appear in `portfolio.financialAccounts[]`?* Until it is answered the live path serves no net worth. Both branches are built and tested against fixtures, so the answer is a configuration change rather than a code change.

Consequences — Supersedes the **formula clause** of [ADR-038](#adr-038--net-worth-calculation) only; its intent and its prohibition on serving eMoney's displayed total are carried forward unchanged. [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-02**, **PL-11**; [data-model.md §4.1](/03-data/data-model/); [08-planning salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §3; blocker tracked in [status.md](/04-integrations/status/).

---



### ADR-061 — Orion / eMoney de-duplication is enforced in Salesforce


|            |                            |
| ---------- | -------------------------- |
| Status | **Proposed**               |
| Date | 2026-09-02                 |
| Owners | Neopix, Callaway           |
| Tags | data, planning, portfolio  |


Context — [ADR-011](#adr-011--orion-wins-on-duplicate-account-numbers) has middleware de-duplicate when account numbers match. That is not reachable against the resource as built, for two independent reasons:

- **There is nothing to match against.** The 26 Aug `financial-accounts` contract returns `portfolio.financialAccounts[]` and `financialPlanning` — no linked-account array at all.
- **The matching key never arrives.** The resource returns `accountNumberMasked`. [ADR-059](#adr-059--account-numbers-are-masked-to-three-digits) records that de-duplication matches on the **full** number, held server-side — but that is Salesforce's server, not ours. It does not cross the resource boundary, and a three-digit mask is not a key.

The rule was in fact already agreed upstream, in the same place the data lives. On **27 August** Neopix asked Callaway to keep linked accounts separate from `financialAccounts[]` — because rows inside that array are summed into the portfolio rollups and net worth, so the client sees the same money twice — together with the accompanying rule: *where a client linked something through eMoney that Orion also manages, Orion wins, so it appears only in `financialAccounts[]`*. That is ADR-011's rule, stated at the boundary where the full account number still exists.

Decision — **Salesforce marks; middleware excludes.**

1. Salesforce **matches** — it is the only party that can, holding both unmasked numbers — and returns the matched `FinServ__FinancialAccount__c` Id on the eMoney account row.
2. Salesforce does **not** filter the row out. A row removed upstream is indistinguishable from a household that has no held-away accounts, and the exclusion would then be enforced away from the code that depends on it.
3. Middleware **excludes** the marked row from Planning. Orion wins ([ADR-011](#adr-011--orion-wins-on-duplicate-account-numbers), unchanged), and the exclusion sits beside the ADR-060 net-worth composition it protects. Exclusions are counted per household, because "no held-away accounts" and "they are all Orion's" otherwise render identically.
4. A marker naming an account absent from that household's `financialAccounts[]` is still excluded, and warned about: precedence is not conditional on the two halves of the response agreeing.
5. **A bare `isManaged` boolean is not sufficient and is not acted on.** The Orion integration analysis records that the live `/mobile/v1/financial-accounts` payload returns `isManaged: true` on accounts whose custodian is `"Outside Account"` — so the flag does not currently separate managed from held-away. Excluding on it would hide genuinely held-away accounts from the client's own list. Such a row is kept and reported until a matched Id is available.

> **Why not have middleware infer the overlap?** It cannot. The linked row carries an eMoney identifier and the portfolio half carries Salesforce record Ids; the two id spaces never collide, so a comparison between them is dead code. This was implemented that way first and passed only against a fixture that put a Salesforce-shaped Id on an eMoney row — a case production cannot produce. The marker is what makes the check possible at all.

> **The match key is Callaway's to define, and a false positive is the expensive direction.** An account number is not unique across institutions, so matching on the number alone admits collisions. A false positive excludes a genuinely client-linked account — the client loses an account from their own list with nothing to indicate why — whereas a false negative merely shows a duplicate, which is visible and reportable. Match on account number **and** institution, and prefer a miss to a wrong match.

> **Open premise, and it belongs to Callaway.** [data-model.md §4.5](/03-data/data-model/) specifies no account-number field on `LinkedExternalAccount`. If the unmasked eMoney account number is not synced into Salesforce, then **neither side** can match and this ADR has no mechanism. Confirm before building.

ADR-011's substantive rule is unchanged and still binding: **Orion is authoritative, and nothing is ever double-counted.** Only the location of enforcement moves — from a middleware match on a key it does not receive, to a source-side guarantee it can check.

Consequences — Supersedes the **mechanism clause** of [ADR-011](#adr-011--orion-wins-on-duplicate-account-numbers); the rule itself is carried forward. Requires Callaway to return `matchedFinancialAccountId` on eMoney account rows, alongside the linked-account array that does not yet exist ([ADR-040](#adr-040--institution-first-emoney-linking) depends on the same gap), and to confirm the unmasked eMoney account number reaches Salesforce at all. [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-08**; [data-model.md §4.5](/03-data/data-model/); [08-planning salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §5; blocker tracked in [status.md](/04-integrations/status/).

---

### ADR-062 — Egnyte is the document vault


|            |                            |
| ---------- | -------------------------- |
| Status | **Proposed**               |
| Date | 2026-09-07                 |
| Owners | Neopix, Callaway           |
| Tags | documents, egnyte          |


Context — [ADR-030](#adr-030--document-vault-api-path) names **eMoney Vault**. The firm's documents are in **Egnyte**, and Callaway's own Salesforce org has recorded that from the beginning: `Account.Egnyte_CustomFolderPath__c` (formula) and `Account.Egnyte_Custom_Path__c` (writable override) carry the per-household folder path, and `FinancialAccount.IAA_Logged_in_Egnyte__c` records Egnyte use per account. Egnyte is not a proposal; it is what the firm already runs.

The global integration contract puts the swap behind exactly this gate — an alternate vault vendor is out of scope *"without a new ADR (port allows swap later)"*. This is that ADR.

ADR-030 anticipated the move and the port was built for it: it was named `VaultProvider`, not `EMoneyProvider`, so the vendor change costs a configuration switch rather than a rewrite. Three things do **not** swap for free, and a fourth is an open risk to the data plane. All four are below.

> **This is not a paper change.** The adapter exists, is unit-tested, and as of 7 September 2026 has been exercised against the live Egnyte domain `bleakleyfinancialgroup`. Confirmed working: the OAuth password grant, the 30-day token lifetime, folder listing and paging, every file field name, and the DOC-06 upload → DOC-02 identity. Two things are blocked, and both are settings on the client's own domain rather than engineering work. Detail and evidence: middleware `docs/engineering/egnyte-vault.md`.

Decision — **E09 documents are served from Egnyte through the unchanged `VaultProvider` port.**

1. `providerId()` returns **`egnyte`**. The port, `openapi.yaml` and the mobile API are unchanged — this is the swap ADR-030 said would be a swap.
2. **The attribution string changes.** *"Powered by eMoney Vault"* ([09-documents/02-specify.md](/05-specs/09-documents/02-specify/), Naming) is wrong the moment Egnyte ships and must not reach a client. **Callaway to supply the replacement, or confirm attribution is dropped.**
3. **Archive is structural, not a flag.** Egnyte has no `isArchived`. DOC-04 lists a configured subfolder beneath the household path and DOC-02 excludes it. The subfolder name is configuration because it must match whatever convention the firm's advisors already use — **if the app and the advisors disagree about what is archived, DOC-04 is worse than unshipped.** Callaway to name it.
4. **Download is a shared link bounded by clicks, not by time.** Egnyte's `expiry_date` and `expiry_clicks` are mutually exclusive; the click bound is the stronger of the two, because `expiry_date`'s granularity is a whole day and would leave a leaked URL good for unlimited downloads until midnight. The link is single-use. `expiresAt` on the wire is therefore a **middleware promise about when to ask again** (NFR-02), not a vendor guarantee — the vendor's guarantee is stricter.
5. **`documentType` and `uploadedBy` are derived or null — never invented.** Egnyte carries no document type; it comes from custom metadata under a namespace and key **Callaway must name**, and is `null` until they do. Egnyte reports an uploading *user* where the contract wants a *role*; the rule is that our own API is the only thing writing as the service account, so a file attributed to that account is the client's and any other uploader is the firm. Where neither is derivable the adapter reports null, the projection maps null to `other`, **and counts it** — because the contract offering `other` is precisely what would let a total classification failure look like a normal answer.
6. **Documents are projected, not passed through.** Egnyte permits **two calls per second and 1,000 per day** on an entry plan. A Docs tab that called Egnyte would be exhausted by two clients refreshing at once, and the whole firm would get roughly a thousand list views a day. `GET /api/v1/documents` reads PostgreSQL; a worker refreshes it. Consistent with [ADR-002](#adr-002--salesforce-tier-a-default-source)'s Tier A projection pattern, and it is the plan tier — not a performance preference — that decides the cadence.
7. **The household → vault path comes from Salesforce**, `Account.Egnyte_CustomFolderPath__c`, not from a convention middleware defines. **Callaway to confirm it is populated for every household**, not only those where the override was set: a field that exists and is empty is a failure this delivery has already met twice, on `roleType` and on `featureKeys`.

> **The open risk, and it may change the data plane.** DOC-05 assumes a URL the client fetches directly. Measured 7 September: Egnyte refused `accessibility: anyone` on the test folder — *"link creation has been blocked due to sharing restrictions for file content"* — while a `domain` link to the same file succeeded. So link creation works and **public links specifically are blocked by the domain's sharing policy**. A OnePoint client has no Egnyte account, so a public link is the only kind they can open. Whether the same policy applies to the client folders under `/Shared` is not yet measurable, because nothing has been shared with the service account.
>
> If it does apply and cannot be relaxed, DOC-05 falls back to the **pass-through redirect** [vault.md](/05-specs/09-documents/05-contracts/vault/) §3 already permits — middleware fetches with its own token and streams to the client. Binaries are still never stored (**NFR-03 holds**), but they would then *flow through* middleware, which [ADR-001](#adr-001--middleware-as-the-only-mobile-data-plane)'s data-plane argument pushes against. **That fallback is not built and should not be built until the policy question is answered** — building both paths first means building one of them for nothing.

Consequences — Supersedes the **vendor clause** of [ADR-030](#adr-030--document-vault-api-path); the ADR-002 exception, the DocuSign Won't and the stable mobile API are carried forward unchanged. Requires bundle edits to [09-documents/02-specify.md](/05-specs/09-documents/02-specify/) (the Naming attribution line, and the *Integrations* line under DOC-02, DOC-04, DOC-05 and DOC-06) and to [09-documents/05-contracts/vault.md](/05-specs/09-documents/05-contracts/vault/) §1 (`providerId()`); [openapi.yaml](/05-specs/09-documents/05-contracts/openapi/) is vendor-neutral and needs none. Requires four things from Callaway: the attribution string, the archive folder convention, the custom-metadata namespace and key, and confirmation that `Egnyte_CustomFolderPath__c` is populated for every household. Requires two settings from the client's Egnyte domain administrator: read access for the service account on the client document folders, and a decision on public download links. Evidence and open items: middleware `docs/engineering/egnyte-vault.md`.

---

### ADR-063 — The person → household link is `Primary_Account__pc`, not `ParentId`


|            |                            |
| ---------- | -------------------------- |
| Status | **Accepted**               |
| Date | 2026-09-07                 |
| Owners | Neopix, Callaway           |
| Tags | data, salesforce, identity, configuration |


Context — [data-model.md §1.2](/03-data/data-model/) has said since the first draft that a Person Account "belongs to exactly **one** parent `ClientAccount` via `Account.ParentId`", and repeats it in the §0.1 diagram, the ingest filters and the projection steps. The same document lists that assumption as **unconfirmed**, pending Callaway's field audit: *"`ParentId` vs `AccountContactRelation` for person → parent link"*.

Callaway answered it on **29 July 2026**, in the advisor-location plan, with a third option the question did not offer. Its section 4 is a branch table on record type:

| Incoming Account | Resolve through |
|---|---|
| Household | the Account itself |
| **Person Account** | **`Primary_Account__pc`** |
| Client Entity | `ParentId` |

`ParentId` is therefore correct — for a **Client Entity**, and only there. The [E05 team contract](/05-specs/05-my-team/05-contracts/salesforce/) adopted the branch table. `data-model.md` and the [E03 preview contract](/05-specs/03-configuration/05-contracts/salesforce/) did not, and neither pack's changelog records why.

**Measured against the live Callaway sandbox, 7 September 2026.** `/services/apexrest/mobile/v1/person-details` for the two Person Accounts of household `001Vr00000umom6IAA`:

- `clientAccountId` (`Account.ParentId`) — **null on both**
- `householdId` (`Account.Primary_Account__pc`) — **`001Vr00000umom6IAA` on both**

> **A naming collision sits exactly where the wiring went wrong, and it is worth stating plainly.** Callaway's `clientAccountId` is the **Client Entity**; ours is the **family**. The field whose name matches our entity is not the field that carries our value — `householdId` is. A `ClientAccount` filled from `clientAccountId` is filled from the wrong level and, in this org, from nothing at all.

Decision — **A Person Account resolves to its family through `Primary_Account__pc`, delivered as `householdId` on `person-details`.**

1. The identity graph is keyed on that value. `ParentId` remains the Client Entity → family hop, and the Orion-children query is unchanged: children are still `ParentId = <family>` with `IsPersonAccount = false`.
2. `ClientAccount.sf_account_id` is populated from `householdId` — never from `clientAccountId`, whose name matches ours and whose meaning does not.
3. **The primary advisor is not `Account.OwnerId`.** It is the owner of the family's Related Division, which Callaway resolves; middleware consumes the resolved list and takes the member flagged `isPrimary` from `/mobile/v1/team`. Middleware runs no advisor query of its own — the [E05 contract](/05-specs/05-my-team/05-contracts/salesforce/) already states the rules are Callaway's to execute, and `Primary_Advisor_Relationship__c` / `Secondary_Advisor_Relationship__c` are ruled out.
4. **Advisor preview eligibility is judged on that same resolved team.** [E03 §4](/05-specs/03-configuration/05-contracts/salesforce/) currently defers to the invite rule — Owner or Account Team Member — and **no Callaway document, workshop note or message mentions `AccountTeamMember` at all**. A gate specified against a mechanism nobody has confirmed exists is not a gate; it is an assumption with a 403 attached.
5. **Fixtures model the org, not the assumption.** A fixture Person Account carries no `ParentId` and does carry a household. A fixture that invents the parent makes the failure this ADR corrects unreachable in local runs, which is how it survived four weeks of green suites.

> **Clause 4 is proposed for supersession by [ADR-070](#adr-070--preview-eligibility-is-decided-in-salesforce) (2026-10-21)** — on that clause only. Callaway asked that any user with access to the "Invite Client to App" component may preview, whether or not they are on the resolved team. Until ADR-070 is Accepted, clause 4 stands. Clauses 1–3 and 5 are unaffected: the team is still resolved the same way and still shown to the client.

> **This switches three background projections on.** `ClientAccount.sf_account_id` has one writer, behind the graph, and the team, configuration and planning passes all claim on it being non-null. Against the live org they have therefore always claimed **zero rows, and logged nothing** — the empty-target path returns before the first log line. Expect real load on those passes the first time this ships, and expect households to change state that have never been projected.

Consequences — Corrects [data-model.md](/03-data/data-model/) §0.1 and §1.2 (the person → parent hop, its ingest filters and its projection steps; the `ParentId` statements for Client Entity stand) and closes the field-audit question it carried. Amends [03-configuration/05-contracts/salesforce.md](/05-specs/03-configuration/05-contracts/salesforce/) §4 eligibility. Consistent with [ADR-058](#adr-058--preview-projects-the-household-before-the-invite), whose synchronous refresh cannot happen at all until this lands, and with [ADR-057](#adr-057--salesforce-sync-by-change-log). No Accepted ADR is superseded — none of them names `ParentId`. Open with Callaway: whether `isPrimary` is guaranteed present on every team payload (their collection marks it optional), and whether `AccountTeamMember` is populated in the org at all.

---


### ADR-064 — Orion API supplements Salesforce for portfolio data


|            |                            |
| ---------- | -------------------------- |
| Status | Accepted                   |
| Date | 2026-08-25                 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | scope, orion, portfolio, data |


Context — [ADR-003](#adr-003--no-orion-connect-api-in-neopix-scope), [ADR-024](#adr-024--holdings--orion-performance-source) and [ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow) lock portfolio to Salesforce Tier A and name a change order as the only way out. Brandon Gage opened that change order on 19 August: *“I want to talk about Orion data and using the API to get it, I think we need to estimate the effort and ask the client for $ to make it happen.”*

Two findings settled the shape. **Orion's own documentation, read 20 August, put the data on standard endpoints** — `/Portfolio/Assets`, `/Portfolio/Transactions`, `/Reporting/Extracts/UnrealizedTaxLots` — not on custom Data Queries. That was the order-of-magnitude cost question and it resolved in our favour. And the 25 August sync established why Salesforce cannot simply be made to carry the volume: *“when you start pulling in holdings and transactions, it's such a large quantity of records that the API in the Salesforce is too slow”* (Brandon Gage).

Decision — **Salesforce remains the base. Middleware pulls from the Orion API only what Salesforce does not carry.** Marko Dinić stated the shape and it was agreed in the room: *“we use the data that we already have in Salesforce, and we just pull in the data from Orion that is missing in Salesforce.”*

1. **Batch, never request-path.** Orion publishes no push for portfolio data — the webhooks guide is explicit that webhooks carry notifications and alerts only, with account and position events on the roadmap. Freshness therefore equals our polling schedule whichever architecture we choose, which makes a daily chunked pull the vendor's own documented pattern and a live per-request call an argument against it. **This is the clause that replaces ADR-003:** middleware may hold Orion credentials and call Orion from a scheduled worker — never inside a mobile request.
2. **Join on identifiers, never on the masked account number.** The Orion ID is stored in Salesforce on the client record and is exposed on Callaway's `/mobile/v1` custom endpoint, so matching an Orion record to our entity is a lookup on an external id we already hold ([ADR-063](#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)). [ADR-059](#adr-059--account-numbers-are-masked-to-three-digits) cut the mask to three digits and its own note warns this weakens cross-source matching. Where the account-level Orion ID is absent, fall back to the under-management flag [ADR-011](#adr-011--orion-wins-on-duplicate-account-numbers) already prefers — not to the masked value.
3. **eMoney does not move.** Planning data continues to arrive through Salesforce; the volume never justified a direct path — *“we're talking like one one-hundredth of the amount of data”* (Brandon Gage). [ADR-009](#adr-009--portfolio-orion-only-planning-emoney-only)'s domain split is untouched. This ADR opens **one** direct integration, not two.
4. **Won't stays Won't.** P-08 tax lots, P-09 transactions and P-10 performance-vs-benchmarks remain out of this delivery. The endpoints existing does not put the surfaces in scope — that needs [ADR-044](#adr-044--orion-portal-parity-for-v1-portfolio) superseded and a change order of its own.

**Ingest lands shadow-first.** Pull daily, store, and compare against the Salesforce values without serving anything. No UI change and no client impact, and the precedence rule between the two sources gets written from observed divergence rather than argued. If they agree, the decision is trivial; if they diverge, we find out before a client does.

Estimate and window — **120 hours over three weeks**: one week of analysis, two of implementation and validation, agreed 25 August against a **13 September** target.

Open — four items. None changes the shape above; the first two gate the start.

- **The credential is not yet usable.** The account Pat issued is unconfirmed as sandbox and unconfirmed as an API user — in Orion that is a checkbox in the portal. [orion.md §3](/04-integrations/orion/) still classes it exploration-only, and it stays that way until this is confirmed.
- **The change order paperwork must name the ADRs it supersedes** — ADR-003 at minimum, ADR-002, ADR-024 and ADR-025 as amendments. Otherwise the build runs against a bundle that still forbids it.
- **Performance is the one unverified availability question.** One-, three- and six-month returns are not on the batch-pull endpoint list; they sit under Reporting and may only be reachable through a Data Query. Brandon's position is firm and right: *“we're not going to calculate it for them. There's no way we're getting in the middle of calculating performance. We'll do it wrong and then be blamed for it.”* If Orion will not serve it, the figure stays Salesforce-sourced.
- **Orion ID on the financial account** — confirmed present on the client record, unconfirmed on the account. Callaway to check whether Evan's endpoint can carry it.

Consequences — Supersedes [ADR-003](#adr-003--no-orion-connect-api-in-neopix-scope). Amends [ADR-002](#adr-002--salesforce-tier-a-default-source), [ADR-024](#adr-024--holdings--orion-performance-source) and [ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow). Rewrites [AGENTS.md](/agents/) hard constraints 2 and 3, and [orion.md](/04-integrations/orion/) §1 and §3. New: an `IOrionGateway` port with fixture and live adapters — the same pattern as every other integration, so going live stays a config swap — a daily resumable `OrionSyncWorker` with per-endpoint cursors, and divergence reporting.

**The target model absorbs this without new design.** `Holding` (§3.4), `PerformanceDataPoint` (§3.5) and `AssetAllocationSlice` (§3.6) already exist and [ADR-037](#adr-037--holdings-storage-schema) already mandates normalised rows; `data_as_of` already expresses staleness, so an Orion outage serves the last good snapshot rather than a blank. What is genuinely new is the credential: a non-expiring service account in our runtime reopens [architecture.md §9](/02-architecture/architecture/) and needs OnePoint security review as a **gate, not a line item**.

> **Say the storage plainly rather than let Security find it in a diagram.** We would hold complete holdings for every household. The 13 August review moved the other way on purpose — surname, date of birth and SSN were removed to shrink what middleware holds. This grows it. Encryption at rest, a retention rule, and no holdings in logs are conditions of the build, not follow-ups.

**Two numbers for one account is the risk this creates.** Advisors keep reading the Salesforce figure while clients read ours, and that is the support ticket this design generates. Salesforce stays authoritative for identity, households, feature flags, profile and team; Orion-direct becomes authoritative for mobile portfolio figures **once shadow ingest shows the two agree**; divergence past a threshold raises an ops signal and is never silently resolved in favour of whichever source answered first. Net worth ([ADR-038](#adr-038--net-worth-calculation)) is recomputed in middleware, so the Orion path must be checked for double counting against eMoney's view of the same accounts before anything reaches a client.

---

### ADR-065 — New articles and documents arrive on the bell, not by push


|            |                                                          |
| ---------- | -------------------------------------------------------- |
| Status | Accepted · **amended**                                   |
| Date | 2026-09-15 · amended 2026-10-27, 2026-10-30 · recorded 2026-12-04 |
| Owners | Neopix, OnePoint                                         |
| Tags | alerts, insights, documents                              |


> Recorded 2026-12-04. The decision was taken and built on 2026-09-15 and was written down only in
> middleware; this is its first entry in the bundle. The amendments below are in the order they were made.

Context — The client asked to see newly published articles and newly added vault documents. The bundle had
both only as OS push — **IC-04** and **DOC-10** — which [ADR-032](#adr-032--push-notifications-scope) puts in
Phase 2. The bell [ADR-032](#adr-032--push-notifications-scope) already chose had no type for either, and
[ADR-016](#adr-016--v1-action-required--concrete-items-only) limits it to concrete tasks.

Decision — Two **arrival** alert types on the existing bell, both **Must**:

- `insight_published` (**AR-15**): the firm has published since the client last opened Insights.
- `document_uploaded` (**AR-16**): a document the client did not upload has appeared in their vault.

The wire name is `document_uploaded`, not a new `document_added`, because
[data-model §9.4](/03-data/data-model/) already declared `document_uploaded` for this trigger.

**ADR-032 is upheld, not reopened.** No APNs, no FCM, no device token, no **C-10** consent record. **IC-04**,
**DOC-10**, **AR-14** and **C-16** stay Won't. Anyone closing IC-04 or DOC-10 against this would conclude the
app pushes, and it does not.

**These are the first types triggered by an event, not a state.** "An article was published" never stops
being true, so the other types' rule (emit while the condition holds) would emit forever. Each arrival is
therefore measured against a per-client mark:

- `ClientUser.insights_seen_at` and `documents_seen_at` ([data-model §1.2](/03-data/data-model/)) are both
  the emission threshold and the dismiss state. One field each, so the badge and the screen cannot disagree.
- **The mark floors at activation.** A client who has never looked gets what arrived after `ActivatedAt`,
  not the whole back catalogue. Read as "null means everything is new", the first Home a new client loads
  would announce every article and every onboarding document.
- Cleared by **dismiss**, or by a read of the domain's own list (**IC-01** first page, **DOC-02**). Not by the
  Home insights preview, not by the **DOC-04** archive, never by the alert list itself.
- **One row per domain**, not per item, with no `relatedEntityId`. The destination is the list: an article
  opens in a WebView on its own URL and a document is downloaded, so N rows would carry N identical links.
- **AR-16 excludes** the client's own **DOC-06** uploads, archived documents, and documents whose uploader the
  vault did not report (counted as the client's own, the default **DOC-02** already applies).
- **Still no alert table** ([ADR-036](#adr-036--alert-persistence-model)): the rows are computed at read time.

Consequences — [10-alerts](/05-specs/10-alerts/02-specify/) gains **AR-15** and **AR-16**; the `AlertType`
enum gains both values and `relatedEntityType` gains `insight`. [ADR-016](#adr-016--v1-action-required--concrete-items-only)
is amended: the bell carries arrivals as well as tasks. Arrivals are `info`, so they sort below a broken
connection.

*Amended 2026-10-27 — one `document_uploaded` row per document.* Product asked that every document alert lead
to that document. **AR-16** now emits one row per unseen document: `relatedEntityId` is the document id, the
deep link `onepoint://documents/{id}`, the message the document's name. Each person resolves each row on
their own, by opening the document (`POST /api/v1/documents/{id}/seen`, [09-documents](/05-specs/09-documents/05-contracts/openapi/))
or by dismissing the row; both write the same seen record (`ClientDocumentSeen`,
[data-model §5.3](/03-data/data-model/)). Opening the documents list **no longer** clears anything.
`documents_seen_at` is no longer written; what it already marks as seen stays seen, as the floor. The
documents list marks each row `isNew` by the same rule, so the row and the alert cannot disagree.
`insight_published` is unchanged: one row, cleared by its watermark.

*Amended 2026-10-30 — Home carries the action types only.* With a row per document, Home's Action Required
section could fill with documents. `GET /api/v1/home` `actionRequired` now carries only the types that need
the client to act: `linked_account_broken`, `missing_required_field`, `profile_proposal_decided` and
`planning_update` — every type that is not an arrival, so a new type lands on Home unless it is decided to
be an arrival. `insight_published` and `document_uploaded` stay on `GET /api/v1/alerts` and in
`notificationSummary.totalOpenCount`. The badge still equals the `/alerts` list; Home's list is a subset of it
([10-alerts NFR-02](/05-specs/10-alerts/02-specify/#non-functional-requirements)).

---

### ADR-071 — Net worth is calculated in Salesforce


|            |                            |
| ---------- | -------------------------- |
| Status | **Proposed**               |
| Date | 2026-10-21                 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | data, planning             |


> Number provisional: ADR-065 to ADR-070 are recorded on other branches. Renumber on merge if needed.
> *Note 2026-12-04:* ADR-065 is now recorded in this file.

Context — [ADR-038](#adr-038--net-worth-calculation) has middleware compute net worth, and [ADR-060](#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) restated the formula against the Salesforce resource as built. ADR-060 could not settle one question — does eMoney's `total_assets` already contain the Orion-managed book? — so its default strategy, `unknown`, serves **no** net worth, total assets or total liabilities. That default is live: on 2026-10-20 the Azure preview showed none of the three for a sandbox household whose `/financial-accounts` response carried all of them.

Two requests then arrived that resolve the question by moving it:

- **OnePoint** asked that net worth be eMoney's asset total plus the Orion AUM.
- **Callaway** added `portfolio.householdNetWorth` to `/financial-accounts` and defined it as *"the calculated total of the current Orion AUM in Salesforce + eMoney Asset Total (which is the eMoney Net Worth minus all Planning Accounts where `managed_in_orion` = TRUE)"*, and named `financialPlanning.plan.total_assets` / `.total_liabilities` as the source for assets and liabilities.

That is OnePoint's formula, computed where both halves and the `managed_in_orion` marker live ([ADR-061](#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)). The double count ADR-060 guarded against is excluded at the source, by the party that can see it.

Decision —

1. **Net worth is `portfolio.householdNetWorth`, served as Salesforce publishes it.** Middleware does not add, subtract or reconcile terms to produce it. A null or absent value is omitted, never zero.
2. **Total assets and total liabilities are `financialPlanning.plan.total_assets` and `.total_liabilities`**, served as published. A real `0` is served as `0`; an absent value is omitted.
3. **Each figure stands on its own.** A missing net worth no longer withholds assets or liabilities, and the reverse. They are served side by side and **are not expected to reconcile**: assets and liabilities are eMoney's plan view, in which the Orion-managed accounts carry eMoney's value; net worth carries Orion's. The gap is that valuation difference (9,920.78 on the household that surfaced this). Middleware must not adjust either side to make them agree.
4. **Every figure served has a source date** ([08-planning](/05-specs/08-planning/02-specify/) NFR-02). A figure with no source date is omitted. A retrieval or sync time is not substituted for a valuation date. The response keeps its single `dataAsOf`, set to the **oldest** date among the figures it carries, so it never claims more freshness than the stalest of them.
5. **The ADR-060 calculation is kept as a rollback, not as an alternative.** The composition setting gains a fourth value, `salesforce_calculated`, which applies decisions 1–4 and is the **default** when nothing is set. The ADR-060 values (`emoney_includes_managed`, `emoney_excludes_managed`, `unknown`) keep their ADR-060 behaviour unchanged, including all-or-nothing omission and the `plan.net_worth` reconciliation, so a wrong `householdNetWorth` can be withdrawn by configuration alone, without a release. They are for rollback only. The ADR-060 path, its setting values and the inputs it alone needs are **removed after a stable period agreed with OnePoint**, by a follow-up change that cites this clause. While the rollback exists, insurance cash value and home value remain ADR-060 terms only; under `salesforce_calculated`, whether they are in the Salesforce figure is Callaway's to state.

   > **Rollback restores nothing visible today.** ADR-060's path also requires the plan's `as_of`, which is null on every live household seen so far, so switching back withholds net worth as it does now. It is a way to stop serving a wrong figure, not a way to serve a different one. Callaway's definition of `householdNetWorth` implies eMoney's figures **include** the Orion-managed accounts, which makes `emoney_includes_managed` the correct rollback value rather than `unknown` — to be confirmed.

Open items — each blocks a part, not the whole.

- **The date rule when a source date is missing (OnePoint).** Decision 4 is the strict reading: no source date, no figure. PL-06 expenses are already served dated by the last Salesforce sync when `plan.as_of` is null, so the bundle currently applies NFR-02 two ways. OnePoint to choose: **strict** for every monetary figure (expenses included), or **sync-time fallback** for every monetary figure, labelled as "last synced", not "valued". The second shows the household that surfaced this immediately; the first waits for Callaway's dates. Middleware builds whichever is chosen in one place.
- **The date of `householdNetWorth` (Callaway).** It combines an Orion AUM and an eMoney figure, each with its own as-of. Middleware needs one date, or a field carrying it. Under the strict rule, decision 4 withholds net worth until then.
- **The date of the plan totals when `plan.as_of` is null (Callaway).** The household that surfaced this has a null `as_of`, so decision 4 withholds its assets and liabilities as well. Populating `as_of` is the fix; inventing a date is not.
- **Figures that do not add up (OnePoint).** The screen will show Assets − Liabilities ≠ Net Worth. OnePoint to accept that, with or without a label such as "per financial plan" on the eMoney figures.
- **Freshness (OnePoint).** The Orion term is the AUM **held in Salesforce**, not a live Orion read at login as first asked; [AGENTS.md](/agents/) hard constraint 2 forbids an Orion call on the request path in any case.
- **The Salesforce field behind `householdNetWorth`** is `(TBD)`, and whether it includes insurance cash value and home value.
- **Year-to-date change (Callaway).** `netWorthYtdChange` and `netWorthYtdChangePct` come from the eMoney plan (`plan.net_worth_ytd_change`), so they describe eMoney's net worth, not `householdNetWorth`. Served beneath the new headline, the change would not belong to the figure above it. Callaway to say whether a change figure on the same basis as `householdNetWorth` exists. Until one does, under `salesforce_calculated` both YTD fields are **omitted**, not carried over. PL-02 already makes them optional.
- **Rollback value (Callaway).** Confirm that `plan.total_assets` includes the Orion-managed accounts, as the `householdNetWorth` definition implies (decision 5).

Consequences — Supersedes [ADR-060](#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) whole and the "middleware computes" intent of [ADR-038](#adr-038--net-worth-calculation); ADR-038's prohibition on serving eMoney's displayed total survives in substance. Rewrites [AGENTS.md](/agents/) hard constraint 6. Amends [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) **PL-02**, the `NetWorth` schema in [08-planning openapi.yaml](/05-specs/08-planning/05-contracts/openapi/), [08-planning salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §1 and §5, [data-model.md §4.1](/03-data/data-model/), [emoney.md](/04-integrations/emoney/), [orion.md](/04-integrations/orion/) and [status.md](/04-integrations/status/). Middleware: `Planning:NetWorthComposition` gains `SalesforceCalculated` and defaults to it. That path reads the field and passes it through, with per-figure omission. `NetWorthCalculator` stays behind the ADR-060 values for rollback (decision 5) until the follow-up removes it.

---



### ADR-070 — Preview eligibility is decided in Salesforce


|            |                            |
| ---------- | -------------------------- |
| Status | **Proposed** — number provisional: this copy of the bundle ends at ADR-064, and ADR-065–069 are recorded elsewhere |
| Date | 2026-10-21                 |
| Owners | Neopix, Callaway, OnePoint |
| Tags | configuration, security, salesforce |


Context — [ADR-063](#adr-063--the-person--household-link-is-primary_account__pc-not-parentid) clause 4 made advisor preview eligibility a middleware check: `POST /api/v1/config/preview-session` issues a session only when `actorSfUserId` is on the household's **resolved advisory team** — the team Callaway returns on `/mobile/v1/team` and middleware projects ([E03 salesforce.md §4](/05-specs/03-configuration/05-contracts/salesforce/)).

Callaway reported on **21 October 2026** that this refuses users it should not: *"sometimes a Salesforce user may be setting a team which they are not a part of on the household, and therefore cannot see the preview. However, any user which has access to the 'Invite Client to App' component should be able to see this preview, even if they are not on the Advisory Team."*

Three facts make the existing gate the wrong place for the rule:

- **Invites carry no such check in middleware.** `/invites` records the acting user and does not compare it with the team; invite eligibility is enforced in Salesforce ([02-users salesforce.md §1](/05-specs/02-users/05-contracts/salesforce/)). The same user could therefore invite a client and then be refused that client's preview.
- **The gate is only as fresh as the last team projection.** A household whose team refresh failed, or has not run, refused a user who is genuinely on it — middleware answered 502 for the second case rather than guess.
- **Middleware cannot see Salesforce component access.** The rule Callaway states can only be enforced where the component is.

Decision — **Who may open a preview is decided in Salesforce, by access to the "Invite Client to App" component. Middleware does not check the acting user against the household's advisory team.**

1. Middleware issues a preview session to any `actorSfUserId` Salesforce sends over `sfServiceAuth`. It no longer reads the projected team or the primary advisor for this purpose. The team is still projected on every preview, because the preview shows it.
2. **`actorSfUserId` stays required.** It no longer authorises anything, but it is the only record of who opened a preview: it is carried in the session token and attached to every preview read. A request without it is refused with `403`.
3. **The relatedness check stays.** The person and the household named in the request must belong to one another, and a mismatch is refused with `403`, not `404`, so the endpoint cannot be used to map the org by guessing ids. This is data integrity, not permission, and Salesforce cannot make it for middleware.
4. Everything else about preview is unchanged: household-scoped, read-only, short-lived, the same effective-flag computation as the client ([ADR-047](#adr-047--advisor-preview-requires-a-web-deliverable-client-surface), [ADR-058](#adr-058--preview-projects-the-household-before-the-invite)).

**The cost, stated rather than implied.** `sfServiceAuth` proves the org and nothing about the user. With the team check gone, **a holder of the Salesforce service key can preview any household in the firm**, and the only limit on which users can trigger a preview is the component's visibility in Salesforce. [E03 NFR-04](/05-specs/03-configuration/02-specify/)'s "must not elevate beyond the acting advisor's book" is restated accordingly: the ceiling is Salesforce's component permission, and middleware enforces the session's scope (one household, read-only, short TTL), not the user's eligibility. The service key already permits invites and other Salesforce-facing writes, so this does not change what a stolen key can do — but it is a deliberate move of a check out of middleware, and OnePoint should accept it in writing.

Open — with Callaway:

- **The component's API name and the permission behind it.** "Invite Client to App" is the label Callaway used. The permission set is presumed to be `Mobile_Invite_Client` ([02-users salesforce.md §1](/05-specs/02-users/05-contracts/salesforce/)) — confirm, `(TBD)` until then.
- **Whether the preview action sits inside that component.** If it sits in the configuration LWC instead, that LWC must apply the same access rule, or the two drift.

Consequences — Supersedes [ADR-063](#adr-063--the-person--household-link-is-primary_account__pc-not-parentid) **clause 4 only**; clauses 1–3 and 5 stand. Amends [E03 02-specify.md](/05-specs/03-configuration/02-specify/) NFR-04 and CFG-02, [E03 salesforce.md](/05-specs/03-configuration/05-contracts/salesforce/) §3.1 and §4, the `preview-session` operation in [E03 openapi.yaml](/05-specs/03-configuration/05-contracts/openapi/) (description, `403`, `actorSfUserId`), and [architecture.md](/02-architecture/architecture/) §5 (advisor preview) and the §9 threat table. Middleware: the advisory-team check, and the `502` it returned when no team had been projected, are removed; the change is prepared and held until this ADR is Accepted.

---



### ADR-072 — eMoney linking runs in eMoney's UI Components


|            |                                  |
| ---------- | -------------------------------- |
| Status | **Proposed** — number provisional: ADR-065–069 are recorded elsewhere |
| Date | 2026-11-18                       |
| Owners | Neopix, OnePoint, eMoney         |
| Tags | planning, emoney, scope, security |


Context — PL-09 and PL-10 were written for an **eMoney-hosted linking URL**: middleware hands the app a configured address, makes no eMoney call, and the WebView does the rest ([ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow), [ADR-040](#adr-040--institution-first-emoney-linking)). That URL was never supplied ([E08 salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 #5), so `POST /planning/link-institution` has only ever answered 403 `link_unavailable`.

What eMoney supplies instead is a set of **UI Components**, published as npm packages under `@emoneyadvisor` (Add Accounts Dialog, Connection Management, Accounts by Connection; version 2.10.0 inspected on 2026-11-18). They are web components the host page configures and runs. They do not log the client in themselves. They need:

- an **eMoney access token** with scope `AggApiUser`, bound to one eMoney user. It is obtained with the OAuth client-credentials grant and an **RS256 client assertion** signed with OnePoint's certificate (`sub` = `iss` = the UI ClientId, `aud` = the token URL, plus a `userid` claim naming the eMoney user);
- the eMoney **user id**, the aggregation **base URL** and eMoney's **Components API Gateway Key**, which the components send as the `apikey` header on every request. It is a key of its own for the components, not a ClientId and not the API key middleware uses for its own calls;
- a **redirect URI** for banks that log in with OAuth.

The components then call eMoney's aggregation API **directly from the device**. A bank OAuth login is started with `window.open(bankUrl, '_parent')` and resumed with the `oauthSessionId` the bank returns.

The token cannot be minted on the device, because that would put OnePoint's private key in the app. Some server has to sign the assertion, and middleware is the server that knows who the signed-in client is.

Nothing in Salesforce carries the client's eMoney id. eMoney's Planning API can search clients by email (`GET /public/v2/clients?Email=…`, with a token for the main ClientId, scope `API`); its results match by prefix, so an exact match has to be picked from them.

A working prototype exists outside this bundle (the components harness): a test page with a bridge between the app and the components, run against both a fake of the components and the real 2.10.0 package. On eMoney beta, on 2026-11-19, the whole path ran with the real components:
- the main ClientId's `API` and `AggApi` tokens are issued;
- the UI Components ClientId (issued by eMoney the same day) gets the `AggApiUser` token with the `userid` claim. The main ClientId is refused that scope (`invalid_scope`);
- the components work with that token, the aggregation base URL `…/aggapi/api/v1`, the Components API Gateway Key, and the client's Planning client id as the user id.

Decision —

1. **Linking and relinking run in eMoney's UI Components, hosted on an OnePoint page inside the app's WebView.** PL-10 uses the Add Accounts Dialog. PL-09 uses Connection Management. This replaces the hosted-URL design; [ADR-040](#adr-040--institution-first-emoney-linking)'s institution-first flow is what the components already do.
2. **Middleware makes three kinds of direct eMoney call, and no others: the Planning API client search, enrolment in aggregation, and the token endpoint.**
   - `POST /api/v1/planning/link-session` mints a user-scoped `AggApiUser` token for the signed-in client on the UI Components ClientId, and returns it with the page URL, user id, base URL, Components API Gateway Key and redirect URI.
   - The application-wide `AggApi` token never leaves middleware. It reads and changes every enrolled user, so it is never handed to the device, not even as a fallback.
   - From the search, middleware reads the client's eMoney id and nothing else.
   - **Enrolment** follows eMoney's *Integrating AggApi with Existing Planning Clients*:
     - `PUT /aggapi/api/v1/users/application/{id}` adds an existing client to OnePoint's aggregation application;
     - a 404 there means the client has no aggregation user yet, so middleware then sends `POST /aggapi/api/v1/users` with `{ "userId": <id> }`. No names are sent, though eMoney accepts them as optional.
     - Both calls use the main ClientId with scope `AggApi`.
     - It runs once per client, before the id is stored, so a stored id always means an enrolled user.
   - Middleware never creates a Planning client. That is step 2 of eMoney's recipe, and it is an advisor's job.
   - It makes no account or connection calls.
   - Linked accounts still reach the app only through eMoney → Salesforce → middleware.
3. **The eMoney id is found by email in eMoney's Planning API, never taken from the request.**
   - The email searched is the one middleware already holds for the signed-in client, never one the app sends.
   - A match is an **exact**, case-insensitive email on a client that is not deleted. The prefix results eMoney returns are only candidates.
   - **Exactly one** match is used. **None** is 403 `link_unavailable`. **More than one** is 403 `link_unavailable` plus an ops warning; middleware never picks one, because the wrong pick would link accounts into another person's plan.
   - The id found is **stored** against the client, so a token refresh does not search again. It is searched afresh when the client's email changes, and when eMoney refuses a token for the stored id.
   - **A refusal is settled by one search, not by repeating it** (amended 2026-11-24). When eMoney refuses a token for the stored id, middleware searches once:
     - a **different** id → the stored one was stale: the new one is enrolled, stored and used;
     - the **same** id → eMoney knows the client but refuses its user, and searching or enrolling again cannot change that. Middleware keeps the id, records when it was refused, answers 403 `link_unavailable` and warns ops. For **15 minutes** after that, `link-session` answers 403 `link_unavailable` for this client **without calling eMoney**; after them, one token attempt is made again;
     - **none** or **several** → the id is forgotten and the answer is 403 `link_unavailable`, as for a first search;
     - the search **fails** → the id is kept and the answer is 503, retryable.
   - A repeated refusal is 403 and not 503 because retrying cannot fix it. A 503 would have the app ask again on every refresh, each costing a search, an enrolment and two token calls. An issued token, a different id being stored, and an email change all clear the refusal.
   - Which OAuth error means "eMoney does not know this user" is not yet known. Until eMoney or beta names it, **no** refusal is treated as one: every error from the token endpoint is a failure (503), and the stored id is kept. Under client credentials, `invalid_grant` also means clock skew or a rejected `jti`, which are OnePoint's own faults. Read as "unknown user", it would clear every client's id at once.
   - The email is never logged. Logs carry the outcome only (found, none, several, failed).
4. **The session is a credential.** The response is `Cache-Control: no-store`. The token and API key are never logged, never stored server-side and never put in a URL; the app keeps them in memory and passes them over the WebView bridge. eMoney's error responses are logged by code, never by body. A token-service failure is 503 `link_service_unavailable`, retryable.
5. **Every refresh is a new call.** The page asks for a new token a minute before expiry and on the components' `token-will-expire`, `token-has-expired` and `token-timed-out` events. The app calls `link-session` again; middleware keeps no session state.
6. **Bank OAuth runs in the system browser.** The page intercepts the components' `window.open`, so the WebView never navigates to a bank. The bank returns to an app deep link with `oauthSessionId`, and the app passes it back to the page, which resumes the components.
7. **The private key, the ClientIds and both keys are settings, not code.** Middleware holds two ClientIds (main, UI Components) and two keys: the API key for its own calls, and the Components API Gateway Key it hands to the device. The two keys are never the same value. The private key lives in Key Vault ([azure-hosting.md](/04-integrations/azure-hosting/)), with one certificate per eMoney environment (beta, production). Unconfigured, `link-session` answers 403 `link_unavailable` rather than calling eMoney with a partial configuration. A fixture issuer serves fake tokens outside Production, as every other port does.

**What this costs, stated.**

- **The Components API Gateway Key reaches the device.** The components send it from the WebView, so anyone with the app can extract it. eMoney issues it for that purpose: it identifies the integration at eMoney's gateway, it does not authorise a user, and eMoney does not accept it at the token endpoint. The API key middleware uses for its own calls stays on the server.
- **The device talks to eMoney directly.** Middleware sees neither the requests nor their failures, so linking errors appear only in eMoney's logs and in the events the page passes to the app. The page forwards identifiers and status only, never names or balances.
- **A token scoped to the client's eMoney user is on the device.** It can do whatever eMoney's `AggApiUser` scope allows for that user (list, add, repair and delete connections) until it expires. That is what the components need; the lifetime is eMoney's to set.
- **Linking depends on the email being the same in both systems.** A client whose eMoney email differs from the one middleware holds, or who shares an email with another eMoney client, cannot link until an advisor fixes the eMoney record. The search token (scope `API`) can read every client in OnePoint's eMoney book, so it never leaves middleware.

Open items — each blocks the build or a part of it:

- **Scope (OnePoint, Neopix).** ADR-025 requires a change order for direct eMoney work. This is a token call plus, once per client, a search that reads only the client's id and an enrolment in aggregation; no planning data is read. That is narrower than Tier B as ADR-025 defines it. OnePoint to say in writing whether it is in scope or needs a change order.
- **The Planning client id is the aggregation user id (eMoney).** The search returns a Planning API client id, and the token's `userid` needs an aggregation user. Mostly answered: eMoney's enrolment recipe creates the aggregation user with the Planning client's id (`POST /users` takes it as `userId`), and on beta the components worked with the Planning client id as the user id. Middleware treats them as the same GUID. eMoney to confirm for clients enrolled some other way.
- **Spouses and joint clients (eMoney, OnePoint).** An eMoney client record carries one primary email. Whether a spouse who signs in with their own email can be found, and whether the spouse should link into the same eMoney client, is open. Until it is settled, a spouse with no exact match gets `link_unavailable`.
- **`redirectUri` (eMoney).** Whether an app deep link is accepted, whether it must be registered, and what eMoney appends on a refused bank login.
- **Who hosts and builds the page (OnePoint, Neopix).** The page bundles eMoney's licensed npm packages. It needs an HTTPS host, an npm token held by the build, and a rebuild when eMoney ships a new component version.

Consequences — Amends [ADR-025](#adr-025--tier-b-and-tier-c-in-neopix-sow) by three calls (client search, enrolment, token), and [ADR-020](#adr-020--emoney-contract-signed-tier-b-candidate)'s "WebView remains for link/relink" in mechanism, not intent. It does not touch [ADR-012](#adr-012--no-emoney-gauge-embeds): the components are linking screens, not plan figures. Amends [08-planning/02-specify.md](/05-specs/08-planning/02-specify/) NFR-04, PL-09 and PL-10. In the [08-planning openapi.yaml](/05-specs/08-planning/05-contracts/openapi/) (1.4.0) it adds `POST /planning/link-session`, `LinkSession` and `link_service_unavailable`, and deprecates `link-institution`, `WebViewHandoff` and `LinkedAccount.relinkUrl`. Also amends [E08 salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §6 (#3 withdrawn, #5 replaced), [emoney.md](/04-integrations/emoney/), [data-model.md](/03-data/data-model/) (the stored eMoney id) and [08-planning/01-overview.md](/05-specs/08-planning/01-overview/). Middleware builds this only after the ADR is Accepted and the scope item is settled: an eMoney port with a fixture adapter and a real one (RS256 assertion, token, client search), the stored eMoney id, and the `link-session` endpoint.

---



## Implementation start

Build from Accepted ADRs and locked specifies — see **[READY.md](/ready/)**.

Changes during delivery: route via Neopix change control; update constitution ADR (and PRD if the product story changes) before changing behaviour.