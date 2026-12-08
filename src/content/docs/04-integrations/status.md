---
title: "Integration Status Tracker"
---

> Operational only. Blockers, owners, and next actions.  
> Does not override Accepted ADRs or [normative integration specs](/04-integrations/readme/). When this file and an ADR disagree, the ADR wins.  
> Maintained by: Neopix · Parties: Neopix · Callaway · OnePoint

Last updated: September 9, 2026 (ADR-064 Accepted — Orion API enters scope by change order; the Tier C row moves from Out of scope to In progress with credential blockers named)

---

## Implementation-start posture

Development begins **with stubs/fixtures**. Client credentials and SF field maps are a **parallel track** — they do not gate first commits. See [READY.md](/ready/).

PM ritual: walk this file weekly per [READY.md §5](/ready/#5-delivery-ops-pm-led) — owners, next dates, what stayed on fixtures vs went live.

| If blocked… | Implementation-start posture |
|---|---|
| SF holdings / field TBDs | Empty list / `unavailable` / fixtures — never invent |
| Auth0 / Azure | Mock IdP + local middleware |
| Vault credentials | Fixture `VaultProvider` |
| Insights feed URL | Bundled fixture feed |
| Golden client | Demo fixtures |

### Live vs fixture (pilot)

See [prd.md §5.2](/product/prd/#52-live-vs-fixture-bar-pilot-discipline). Fly-in may stay on fixtures; pilot requires live invite/login and ≥1 real SF portfolio path unless OnePoint waives in writing.

## Summary

| Integration | Need | Status | Blocker | Client owner | Delivery owner | Spec |
|---|---|---|---|---|---|---|
| Salesforce | Required | 🟡 In progress | Sandbox refresh; holdings often absent; FSC license | OnePoint | Callaway + Neopix | [salesforce.md](/04-integrations/salesforce/) |
| Auth0 | Required | 🟡 In progress | Tenant + invite flow not provisioned | OnePoint | Neopix + Callaway (SF actions) | [auth0.md](/04-integrations/auth0/) |
| Orion → SF | Prerequisite | 🟡 In progress | Still carries accounts, balances and allocation. **Holdings and performance no longer depend on this path** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) — but Salesforce stays the served value until shadow ingest confirms the two sources agree, and stays the fallback wherever Orion does not serve a figure | OnePoint | Callaway (assist) · Neopix (consume / gap report) | [orion.md](/04-integrations/orion/) |
| eMoney → SF | Required | 🟡 In progress | Plan, goals and expenses readable via `financial-accounts` (26 Aug). Linked accounts, relink URL, planning allocation and the NW composition answer still to come — E08 builds against fixtures meanwhile and consumes each on arrival without a code change | OnePoint | Callaway (assist) · Neopix (consume) | [emoney.md](/04-integrations/emoney/) |
| eMoney API (Tier B) | Out of SOW | ⚪ Out of scope | Won't without change order ([ADR-025](/01-constitution/constitution/#adr-025--tier-b-and-tier-c-in-neopix-sow)); WebView link only | — | — | [emoney.md](/04-integrations/emoney/) |
| Orion API (Tier C) | Required | 🟡 In progress | **In scope since 25 Aug** ([ADR-064](/01-constitution/constitution/#adr-064--orion-api-supplements-salesforce-for-portfolio-data)) — 120h / 3 weeks against a 13 Sep target. Blocked on two things: the account Pat issued is unconfirmed as **sandbox** and unconfirmed as an **API user** (an Orion portal checkbox), and the change-order paperwork must name the ADRs it supersedes. Open: whether 1/3/6-month performance is servable at all, and whether the Orion ID is on the financial account or only the client record | OnePoint (credentials, Orion contact) | Neopix (ingest) · Callaway (SF ID exposure) | [orion.md](/04-integrations/orion/) |
| Middleware SF sync | Required | 🟡 In progress | Tier A path locked; implementation open | — | Neopix | [salesforce.md](/04-integrations/salesforce/) |
| Advisor preview web | Required (CFG-02) | Not started | Needs web host + `preview-session` ([ADR-047](/01-constitution/constitution/#adr-047--advisor-preview-requires-a-web-deliverable-client-surface)) | — | Neopix + Callaway | [E03](/05-specs/03-configuration/01-overview/) |
| Document vault | Required | 🟡 In progress | Path locked (eMoney Vault); credentials pending ([ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path)) | OnePoint | Neopix | [vault.md](/04-integrations/vault/) |
| DocuSign (in-app) | Out of SOW | ⚪ Out of scope | In-app signing Won't ([ADR-022](/01-constitution/constitution/#adr-022--phase-1-explicit-exclusions)) | OnePoint | — | [vault.md](/04-integrations/vault/) |
| Calendar (scheduling) | **V2** | ⚪ Not this delivery | Provider not finalised, so **MT-03** is Won't. Depth stays locked for V2 ([ADR-034](/01-constitution/constitution/#adr-034--calendly-depth-in-v1)) | OnePoint | — | [calendly.md](/04-integrations/calendly/) |
| Insights feed | Required | ✅ Live | `https://www.onepointbfg.com/news/rss.xml` — HubSpot RSS 2.0, delivered 24 Aug and consumed. **Final: the firm cannot change what it emits**, so its gaps are properties of the delivery, listed in [E06 overview](/05-specs/06-insights/01-overview/) | OnePoint | Neopix | [insights-feed.md](/04-integrations/insights-feed/) |
| Jiffy / digital intake | Out of SOW | ⚪ Out of scope | Won't this delivery ([ADR-022](/01-constitution/constitution/#adr-022--phase-1-explicit-exclusions)) | OnePoint | — | — |
| Azure (middleware host) | Required | 🟡 In progress | Host locked ([ADR-008](/01-constitution/constitution/#adr-008--middleware-on-onepoint-azure)); SKU / Phase B open | OnePoint | Neopix | [azure-hosting.md](/04-integrations/azure-hosting/) |
| App Store / Play | Required for pilot | 🟡 In progress | Developer accounts not provisioned | OnePoint | Neopix (submission support) | [azure-hosting.md](/04-integrations/azure-hosting/) |
| GitHub (mobile) | Required | 🟡 In progress | Repo not provisioned | OnePoint | Neopix | [azure-hosting.md](/04-integrations/azure-hosting/) |

Legend: 🟢 Ready · 🟡 In progress · 🔴 Blocked · ⚪ Out of scope

Data-source tiers (locked): Tier A = Salesforce. Tier B and Tier C = out of Neopix SOW this delivery. See [architecture §2](/02-architecture/architecture/#2-data-plane).

---

## Client-owned prerequisites

| Item | Status | Owner | Notes |
|---|---|---|---|
| SF sandbox (refreshed + test data) | 🟡 In progress | OnePoint / Callaway | Holdings often absent |
| FSC licenses for delivery sandbox users | 🟡 In progress | Callaway | FAR / Relationships |
| Holdings / performance in SF | 🟡 In progress | OnePoint | [ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source) |
| Auth0 non-prod tenant | 🟡 In progress | OnePoint | |
| **Invitation and reset email** | 🟡 In progress | Callaway | **Resolved:** [ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce) is Accepted — Salesforce sends **both** client-facing messages from its own templates, middleware never dispatches mail, and no SMTP relay is required. Covers **A-01**, **A-02**, **C-01**, **A-05** and **C-04**. Two conditions stay outstanding with Callaway: compliance sign-off covering **both** messages, and confirmation that a template can carry the **C-01** App Link with its store-fallback interstitial. Building proceeds; sending real client mail waits on those two |
| **Callaway: Person Account fields** | 🟡 In progress | Callaway | Three read-only fields — invite link, invite id, reset link. Names and types theirs. Kept **out of field history and out of reports**: possession of a link permits activation, so it is handled as a secret ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)) |
| **Callaway: invitation and reset templates** | 🟡 In progress | Callaway | Two templates. Each merges the finished URL middleware returns and **never assembles one** from a host and a token of its own; neither sends while the link field is empty; both address `PersonEmail` |
| **Callaway: inbound send-reset route** | 🔴 Blocked | Callaway | The one middleware → Salesforce call, for client-triggered reset (**C-04**). Apex REST endpoint or a field write plus a record-triggered Flow, Callaway's choice — undecided. Until it exists **C-04** mints a token that nothing dispatches |
| **Callaway: confirm `not_invited` for previewed households** | 🟡 In progress | Callaway | [ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite) creates a `ClientUser` when an advisor previews. It carries the existing `not_invited` status — **no new state, no picklist change**. Only open question: both *previewed* and *never touched* read as `not_invited`, so confirm Callaway does not need to tell them apart in a queue view. No longer blocks the build |
| **Callaway: post the agreed decision payload** | 🟡 In progress | Callaway | Middleware landed the agreed names on 2026-08-30 — `proposalId` / `status` / `reviewedAt` / `reviewedBy` / `reviewNote`, with a supplied `reviewedAt` kept rather than overwritten. **The call-out can be built now.** The superseded `decision` / `reviewedBySfUserId` spellings are still accepted as a transition window and are removed once Callaway posts the agreed names |
| **Change-log sync (SF → MW)** | 🟡 Middleware done, awaiting Callaway | Callaway | [ADR-057](/01-constitution/constitution/#adr-057--salesforce-sync-by-change-log), amended 2026-09-01. Middleware polls `/changelog?since={cursor}` and advances its position only when a whole page applies; a failed record holds the cursor, and no stored position falls back to a full read rather than the head. **Two things outstanding, both Callaway's:** the endpoint has never been called live, and **the response body was never agreed** — the route, the `since` parameter and the cadence were settled 2026-08-20/21, the payload was not, so the adapter reads several plausible shapes and warns when it recognises none. Confirm it and we narrow the adapter. Cadence is 5 min against the agreed ~1 min; five was the stated fallback, and reaching one needs the poll on its own timer. **MW → SF needs nothing** — it is a push by design, not a pull, and all five paths are built |
| **Callaway: feature picklist values** | 🟡 In progress | Callaway | Translation is implemented in middleware (unsuffixed and case-insensitive forms accepted, unmapped names logged). What is missing is on the Salesforce side: the sandbox answers `Feature 1` … `Feature 5`, which gate nothing, so a household reads as fully off while appearing configured. Values must be the catalogue's own names ([resolution.md §2.3](/05-specs/03-configuration/05-contracts/resolution/)) |
| **`portfolio_provider` has no carrier** | 🔴 Blocked | Callaway / Neopix | A three-valued setting (`orion` / `investnet` / `none`) and `enabledFeatures` is a boolean list, so it reaches middleware by no route today. Harmless while Orion is the only provider; blocks any provider switch ([ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce)) |
| **Callaway: dirty-marking on firm / book edits** | 🟡 In progress | Callaway | Middleware no longer reads the firm and book tables ([ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce)), so it cannot infer the fan-out of a book-level change. Cache invalidation depends on Salesforce marking every affected household |
| **Callaway: E05 client-facing role fields** | 🔴 Blocked | Callaway | `Role_Type__c` or `Mobile_Client_Facing__c` on Account Team members. Neither is supplied, so filter condition 3 excludes everyone: two sandbox households of 4 and 18 members both render **empty** (measured 2026-08-11). **MT-01 does not work end to end without this** ([05-my-team salesforce.md §3](/05-specs/05-my-team/05-contracts/salesforce/)) |
| **Callaway: blocking call-out on invite** | 🟡 In progress | Callaway | [ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous) makes `POST /invites` synchronous, so the advisor's click waits on it. Confirm a blocking call-out is acceptable and what their per-call-out timeout is; Apex Continuation is theirs to choose and changes nothing on our side |
| **Callaway: `orionHouseholdIds` on `person-details`** | 🟡 Delivered on sandbox; middleware not yet reading it | Callaway · Neopix | 2026-12-02 — a list, one id per client entity; replaces `orionHouseholdId` (2026-10-27), which is removed. Same list for every member of a household ([data-model §1.1](/03-data/data-model/#11-clientaccount)). Sandbox household `001Vr00000umhsxIAA` sends `10824`, `26102`, `31072`; on Orion staging 31072 does not exist, so an end-to-end comparison needs a household whose ids all exist there. Until middleware reads the list, every synced household loses its Orion key |
| **Callaway: expose `Egnyte_CustomFolderPath__c`** | 🔴 Blocked | Callaway | The field **already exists** in the org — [ADR-062](/01-constitution/constitution/#adr-062--egnyte-is-the-document-vault) names it as the reason Egnyte is the vault. It is not returned by any `/mobile/v1/` resource, so `ClientAccount.vault_folder_path` is never written. The consequence is total, not partial: the E09 sync claims only households that have a folder, so it claims **zero** and projects no documents at all. The fallback is the internal account id, which the fixture vault accepts and a real tenant answers **404** to on every list, download and upload — so the fixture looks like success. Either `person-details` (already carries `householdId`) or `configuration` (already keyed on the household) works; whichever is cheaper. Folder structure confirmed 2026-09-09 |
| Azure subscription for middleware | 🟡 In progress | OnePoint | Host locked; SKU Phase B |
| Apple / Google developer accounts | 🟡 In progress | OnePoint | Pilot / E11 |
| Insights feed URL | ✅ Delivered | OnePoint | 24 Aug — live and consumed |
| Egnyte vault credentials | 🟡 In progress | OnePoint | Vendor changed from eMoney Vault to **Egnyte** on 2026-09-08 ([ADR-062](/01-constitution/constitution/#adr-062--egnyte-is-the-document-vault), Proposed — supersedes the vendor clause of [ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path)). Domain, client id/secret and the resource-owner account; the adapter is built and unit-tested against it. Nothing ships under the ADR-030 naming until ADR-062 is Accepted |
| eMoney → SF field map + golden client | 🟡 In progress | OnePoint / Callaway | |
| **Callaway: E08 linked-account entity** | 🟡 In progress | Callaway | Requested 27 Aug as a **separate** array from `financialAccounts[]` — `Linked_Account__c`, not `FinServ__FinancialAccount__c` — because rows inside that array are summed into the portfolio rollups and net worth, and the client would see the same money twice. With it, the disjointness guarantee ([ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce)) and `Relink_Url__c` for **PL-09**. Unanswered as of 27 Aug ("still wrapping up the first 4 endpoints"). **Does not hold up E08** — the endpoints ship fixture-backed and serve an empty list until the array arrives |
| **Callaway: E08 net-worth composition** | 🟡 In progress | Callaway | One question: does `FinancialPlan.Total_Assets__c` already include the Orion-managed accounts in `portfolio.financialAccounts[]`? Yes → `emoney_includes_managed`, no → `emoney_excludes_managed` ([ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns)). Both branches are built and tested, so the answer is a **setting**, not a change. **2026-10-21:** answered by Salesforce computing it — `portfolio.householdNetWorth` ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce), Proposed). Now open: a source date for `householdNetWorth`, and `plan.as_of` populated ([08-planning salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) §5.1) |
| **Callaway: E08 percent scale** | 🟡 In progress | Callaway | Design doc specifies 0–1 decimals via `toDecimalPercent`; live `/financial-accounts` testing on 12 Aug returned percentage-scaled values (`ytdReturnPct: 7.48`). Affects every E08 percent field. Raised 12 Aug, unanswered |
| **Callaway: E08 planning allocation** | 🟡 In progress | Callaway | No rollup, and no per-account eMoney holdings to compute one from. **PL-03** serves `unavailable`, which is its own specified behaviour ([ADR-010](/01-constitution/constitution/#adr-010--dual-allocation-scopes) — `portfolio_orion` is never substituted) |
| **Callaway: E08 itemized expense fields** | 🟡 In progress | Callaway | `Expense_Name__c`, `Subcategory__c`, `Annual_Amount__c`, `Period_Start__c`, `Period_End__c`, `As_Of__c` — all serialized `null`. **PL-06** serves simple mode meanwhile; middleware computes the annual total by annualizing `frequency` |
| Orion Connect exploration credentials | 🟢 Ready | OnePoint | Gap analysis only — not production Connect |

---

## Next actions

- [ ] OnePoint: hydrate holdings/performance in SF (or accept `unavailable` UX) — [ADR-024](/01-constitution/constitution/#adr-024--holdings--orion-performance-source)  
- [ ] OnePoint: eMoney Vault credentials for middleware  
- [x] OnePoint: Insights feed URL — delivered 24 Aug  
- [ ] OnePoint: Auth0 + Azure tenant access for Neopix  
- [ ] Callaway: compliance sign-off covering **both** the invitation and the reset message, and confirmation that a template can carry the C-01 App Link  
- [ ] Callaway: three Person Account fields, two templates, and the inbound send-reset route  
- [ ] Callaway: confirm a blocking invite call-out is acceptable, and their per-call-out timeout  
- [ ] Callaway: refreshed sandbox + FSC + preference objects  
- [ ] OnePoint / Callaway: golden client (SF + Orion + eMoney) + eMoney field map  
- [ ] Neopix: storage/cache model → OnePoint security review  
- [ ] Neopix: advisor preview web host + `preview-session` (shell MVP) — [ADR-047](/01-constitution/constitution/#adr-047--advisor-preview-requires-a-web-deliverable-client-surface)
- [ ] Callaway: LWC iframe → `previewUrl` once host is reachable

---

## Meeting log (source trail)

| Date | Meeting | Outcome relevant to integrations |
|---|---|---|
| 2026-06-23 | Internal kickoff | SF = Tier A source of truth; middleware concept |
| 2026-06-25 | Client kickoff | eMoney at goal line; Sep fly-in + Oct pilot |
| 2026-06-30 | Workshop 4 | Middleware SF-only (Tier A); live Orion out of SOW |
| 2026-07-06 | Workshops 5–6 | Holdings gap; Orion vs eMoney precedence; eMoney contract signed |
| 2026-07-08 | Workshop 7 | Orion landscape; Tier C deferred from Neopix SOW |
| 2026-07-09–14 | Workshops 8–10 | Nav; no NW without eMoney; Calendly deep-link; institution-first linking; portal parity cut |
| 2026-07-17 | Discovery lock | ADRs Accepted; Tier B/C out of Neopix SOW; vault = eMoney Vault |
| 2026-07-29 | Workshop 11 | Salesforce native templates for invitation and system mail; no third-party email integration |
| 2026-08-21 | Invite and reset decisions | ADR-048 / 052 / 053 / 054 Accepted, ADR-007 Superseded — Salesforce sends both messages, the link is an opaque middleware token, the invite call is synchronous, the identity graph is projected after the invite |

Normative decisions live in [constitution.md](/01-constitution/constitution/) — not in this log.
