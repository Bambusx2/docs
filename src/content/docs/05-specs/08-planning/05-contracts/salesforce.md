---
title: "E08 Planning — Salesforce Work Package"
---

> Global integration: [salesforce.md](/04-integrations/salesforce/) · [emoney.md](/04-integrations/emoney/)  
> Owner: Callaway · Consumers: Middleware  
> Required before: Planning tab demo  
> Behaviour: [../02-specify.md](/05-specs/08-planning/02-specify/) · API: [openapi.yaml](/05-specs/08-planning/05-contracts/openapi/)

> **Rewritten 2026-09-02 against the resource as built.** This package previously specified custom
> objects (`Planning_Overview__c`, `Financial_Goal__c`, `Expense_Item__c`, `Linked_Account__c`) read
> per section. Callaway built planning on **standard FSC objects** exposed through **one bulkified
> resource**, per the 26 August mobile API design revision. Sections 2–5 below are restated to match;
> §6 records what is still missing. Entities and behaviour are unchanged — see
> [data-model.md §4](/03-data/data-model/).

---

## 1. Purpose

Serve **planning read data** from Salesforce (eMoney → SF sync). Middleware computes **net worth** and
**`planning_combined` allocation** from SF inputs. **Link and relink** open eMoney-hosted WebViews.

**Every story below is built now, against fixtures.** The "live source" column records what the
Salesforce resource returns *today*; where it returns nothing yet, the endpoint still ships
contract-exact and fixture-backed so the mobile app is unblocked. Each gap closes as **configuration
or a fixture swap on arrival**, not as new middleware work — that is the point of the port/adapter
split ([architecture.md](/02-architecture/architecture/)).

| Story | Data | Live source today | On arrival |
|---|---|---|---|
| PL-01 Tab gating | Active plan + flags | `FinancialPlan` presence · `Mobile_Features_MASTER_SWITCH__c` | ✅ Live now |
| PL-02 Net worth | NW, assets, liabilities | `portfolio.householdNetWorth` · `plan.total_assets` / `total_liabilities` | Proposed: served as Salesforce publishes them, each on its own date ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce)) — blocked on the two dates in §5 |
| PL-03 Allocation | `planning_combined` slices | — | Serves `unavailable`; mapper wired for slices when a rollup lands |
| PL-04 Plan probability | Plan probability % | `plan.plan_probability_pct` | ✅ Live now |
| PL-05 Monte Carlo | Upside / median / downside % | `plan.monte_carlo_*` | ✅ Live now |
| PL-06 Expenses | Simple or itemized | `expenses[]` (`PartyExpense`) | Simple mode live; itemized enables when the row fields land |
| PL-07 Goals | Goal list | `plan.goals[]` (`FinancialGoal`) | ✅ Live now, with enum/type repair |
| PL-08 Linked accounts | Client-linked external accounts | — | Endpoint live, empty list; populates when the array lands |
| PL-09 Relink | Relink URL → eMoney WebView | — | `relinkUrl` surfaces per row when the field lands |
| PL-10 Link institution | Middleware-issued eMoney WebView URL | eMoney (handoff) | Configured URL — a config value, no code |

---

## 2. The resource

```
POST /services/apexrest/mobile/v1/financial-accounts
Authorization: Bearer <access_token>

{"accountIds":["001Vr00000umqIPIAY", …]}
```

Bulkified — middleware syncs households in batches, not one at a time. The response is a `data[]`
envelope keyed by `requestedAccountId`, each entry carrying **two parallel sections**:

| Section | Contents | Owner pack |
|---|---|---|
| `portfolio` | household OASP rollups + `financialAccounts[]` | E07 — E08 reads `householdNetWorth` as the net-worth figure only (ADR-071, Proposed; `managedHouseholdValue` until then) |
| `financialPlanning` | `plan` (with nested `goals[]`) + `expenses[]` | **E08** |

Response rules the middleware mapper must honour:

- `financialPlanning` is **always an object**, never top-level `null`. Absent data is
  `{"plan": null, "expenses": []}`.
- `plan` is `null` when the household has no `FinancialPlan`; `goals[]` is nested inside `plan` and is
  omitted with it. A null `plan` is **PL-01's "no active plan"** — tab hidden, not an empty overview.
- `expenses[]` is a sibling of `plan` and is always an array, possibly empty.
- Keys under `financialPlanning` are **snake_case**; keys under `portfolio` are camelCase.
- Salesforce picklists arrive **lower-snake-cased** (`Housing` → `housing`, `IN_PROGRESS` →
  `in_progress`). This is not the vocabulary the specify declares — see §4.
- Contract fields whose org metadata does not exist yet are serialized `null`, not omitted.
- **`dataSource`** (string, live in the sandbox since 2026-11) sits directly on each section:
  `portfolio.dataSource` (today `"Orion"`) and `financialPlanning.dataSource` (today `"eMoney"`). The
  middleware shows it as the **Source** under each widget ([../02-specify.md Source and As of](/05-specs/08-planning/02-specify/#source-and-as-of)),
  as sent: Callaway can change the wording without a middleware release. Absent or blank → the
  middleware's configured default (`eMoney` for planning, `Orion` for portfolio) and a Warning in its log.

### 2.1 eMoney refresh (write) — `account-actions` `refreshEmoney`

Per the 26 November 2026 mobile API design. PL-09 and PL-10 call it after the client linked or
repaired accounts, so they reach `planningAccounts[]` before the daily eMoney → Salesforce sync.

```
POST /services/apexrest/mobile/v1/account-actions
Authorization: Bearer <access_token>

{"householdId":"001Vr00000umqHHIAY","operation":"refreshEmoney"}
```

- Queues `EmoneyHouseholdRefreshQueueable`, the job behind the household's **Refresh eMoney** button.
  Success is **202** `{"data":{"householdId","operation","jobId","status":"queued"}}`.
- Asynchronous. The outcome is written later on the household: `eMoney_Last_Sync_At__c`,
  `eMoney_Last_Sync_Status__c`, `eMoney_Last_Sync_Message__c`. Middleware does not read them today.
- **409 `CONFLICT`** — the household has no `eMoney_External_ID__c`, or that id is on more than one
  household. Middleware answers the app 403 `link_unavailable` and logs a Warning.
- 400 `INVALID_REQUEST` (bad id, not a household) and anything else — the app gets 503
  `link_service_unavailable`.
- `operation` is case-sensitive. One record per call.
- **Per org:** permission set `Emoney_Integration_Access` assigned by hand to the API integration
  user. Without it the job runs and stamps the household `Failed`, and middleware has already
  answered 202.
- **Answered by Callaway (Evan), 2026-11-30:** the job takes a few seconds, 15 at most in what he
  has seen; re-read `financial-accounts` about one minute after the refresh is triggered, two to be
  safe. He also says the added accounts then "appear in the list", i.e. the refresh brings newly
  linked accounts into `planningAccounts[]` — his word, not yet seen live (the sandbox is not
  connected to eMoney beta). For middleware this means
  `Planning__EmoneyRefreshPlanningDelayMinutes=2`: the early planning pass reads that same resource,
  and with the due check every 60 s the household is re-read 2–3 minutes after the refresh. He
  suggested the app tell the client to wait at least 2 minutes for added accounts to appear; that is
  app copy for the PM and the mobile team, and would enter PL-10 only through change control —
  middleware answers 202 and promises no time.
- **Still open with Callaway (Evan):** whether two jobs for one household may overlap; eMoney's
  limits per household or org; whether `financial-accounts` could carry `eMoney_Last_Sync_At__c` /
  `_Status__c`. The first two set middleware's cooldown. Until they are answered, a cooldown of
  2 minutes (`Planning__EmoneyRefreshCooldownMinutes=2`) is the suggested value: well over the job's
  ~15 s, so a double tap or a second visit to the screen does not start a second job beside the
  first, and the client still gets 202.
- **Sandbox, 2026-11-27.** The components harness (`real.html`, playing the app) linked a beta bank,
  closed the screen after the change and called `POST /api/v1/planning/linked-accounts/refresh` once
  → 202. Middleware (`feat/emoney-refresh`, `up.cmd rest`) logged `queued (job 707WC00003pizQP)` for
  household `001WC00000zRDj3YAG` at 15:49:06 UTC; Apex Jobs shows the same id,
  `EmoneyHouseholdRefreshQueueable`, submitted by the integration user, **Completed** in the same
  minute with 0 failures. That proves the call, the queue and the job's run — not the data: the
  sandbox is not connected to eMoney beta, so the account linked in beta cannot reach
  `planningAccounts[]`, and a run that fast is no measure of the job's real duration. `Completed`
  only means the Apex did not throw; the household's `eMoney_Last_Sync_Status__c` says what it did.
  Still to prove where Salesforce and eMoney are connected: a newly linked account appears in
  `GET /api/v1/planning/linked-accounts` after the refresh and a planning pass.
- **Sandbox, 2026-11-30 — repeated after the review fixes.** Same setup (`up.cmd rest`, the harness's
  "Refresh now") on `feat/emoney-refresh` with the three review fixes in place (a gateway exception is
  503 and releases the stamp; the Salesforce call no longer follows the request's cancellation; the
  regular and early planning passes never run at once). Middleware logged `queued (job
  707WC00003qbgZz)` for household `001WC00000zRDj3YAG` at 13:14:38 UTC; Apex Jobs shows the same id,
  `EmoneyHouseholdRefreshQueueable`, submitted by the integration user, **Completed** at 8:14 AM org
  time with 0 failures. It shows the success path unchanged by the fixes; the failure paths they
  change cannot be provoked in the sandbox and are covered by tests. Same limit as above: the call
  and the job, not the data.

---

## 3. Objects (read)

| FSC object | Filter | JSON | Middleware use |
|---|---|---|---|
| `FinancialPlan` | `AccountId` = household, first by `LastModifiedDate DESC` | `financialPlanning.plan` | NW inputs, plan probability, Monte Carlo (**PL-02**, **PL-04**, **PL-05**) |
| `FinancialGoal` | `Household__c` = household | `plan.goals[]` | Goals (**PL-07**) |
| `PartyExpense` | `PartyId` = household | `financialPlanning.expenses[]` | Expenses (**PL-06**) |
| `FinServ__FinancialAccount__c` | via `portfolio.financialAccounts[]` | `portfolio.*` | Orion managed value for NW |
| `Mobile_Features_MASTER_SWITCH__c` | hierarchy custom setting | `/mobile/v1/configuration` | `Planning_Overview__c`, `Planning_Goals__c` global switches |
| *(requested)* `Linked_Account__c` | `Account__c` = household | — | Linked accounts (**PL-08**), relink URL (**PL-09**) — **does not exist**, see §6 |

Field maps: [data-model.md §4](/03-data/data-model/).

---

## 4. Type and vocabulary repair (middleware-side)

The resource and the specify disagree on four points. Middleware translates; it does not assume, and
an unrecognised value is logged rather than silently coerced.

| Field | Resource returns | Contract declares | Rule |
|---|---|---|---|
| `goals[].target_year` | string — `"2032"` | integer | Parse; unparseable omits the goal's target year |
| `goals[].status` | picklist — `in_progress` | `on_track` \| `at_risk` \| `off_track` | **Mapping unresolved** — see §6 |
| `expenses[].category_type` | `PartyExpense.Type` — `housing` | `essential` \| `discretionary` \| `goal_based` | **Mapping unresolved** — a spend category is not a planning classification; see §6 |
| `expenses[].is_active` | picklist string — `"active"` | boolean | Map; unrecognised status treated as inactive and logged |

**Percent scale is an open discrepancy.** The design doc specifies 0–1 decimals via
`toDecimalPercent`, and the `financialPlanning` examples honour it (`0.87`). Live testing of the
portfolio half on 12 August returned percentage-scaled values (`ytdReturnPct: 7.48`,
`performance.ytd: 6.72`). Every E08 percent field is affected. Middleware must not guess: the scale is
settled with Callaway before either side stores anything, and until then a value outside `[0, 1]` is
rejected and logged rather than served as a plausible-looking figure. Tracked in
[status.md](/04-integrations/status/).

---

## 5. Net worth

### 5.1 Calculated in Salesforce — [ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce) (Proposed, 2026-10-21)

Replaces §5.2 on acceptance.

| Figure | Source | Definition |
|---|---|---|
| Net worth | `portfolio.householdNetWorth` — source field `(TBD)` | Orion AUM held in Salesforce + eMoney Asset Total, where eMoney Asset Total = eMoney net worth − every planning account with `managed_in_orion` = TRUE |
| Total assets | `financialPlanning.plan.total_assets` | eMoney plan aggregate, as published |
| Total liabilities | `financialPlanning.plan.total_liabilities` | eMoney plan aggregate, as published; `0` is a real value |

Rules:

- Served as published. Middleware does not compose, adjust or reconcile, and does not read
  `plan.net_worth`, `managedHouseholdValue`, insurance cash value or home value for this story.
- Each figure is served or omitted on its own; absent is never zero.
- **The figures will not reconcile**, and that is correct: the plan values Orion-managed accounts at
  eMoney's figure, net worth at Orion's.
- Every figure needs a source date, or it is omitted (PL NFR-02).

**Asks of Callaway — each blocks one or more figures:**

| # | Ask | Blocks |
|:--:|---|---|
| a | **A source date for `householdNetWorth`** — it combines an Orion AUM and an eMoney figure, each with its own as-of. One date, or a field carrying it | net worth |
| b | **`plan.as_of` populated.** Null on the sandbox household that surfaced this, which withholds its assets and liabilities too | total assets, total liabilities |
| c | **Confirm the 9,920.78 gap** on that household (`householdNetWorth` − `plan.net_worth`) is Orion's value of the managed accounts minus eMoney's | sign-off |
| d | **Whether insurance cash value and home value** are inside `householdNetWorth` | sign-off |
| e | **The Salesforce field behind `householdNetWorth`** | data-model entry |
| f | **A YTD change on the same basis as `householdNetWorth`.** `plan.net_worth_ytd_change` describes eMoney's net worth; until a matching figure exists, both YTD fields are omitted | `netWorthYtdChange`, `netWorthYtdChangePct` |
| g | **Confirm `plan.total_assets` includes the Orion-managed accounts**, as the definition of `householdNetWorth` implies. Sets the rollback value (ADR-071 decision 5) | rollback only |

### 5.2 Middleware-computed — current until ADR-071 is Accepted, then rollback only

Kept selectable by configuration after acceptance so a wrong `householdNetWorth` can be withdrawn
without a release, then removed after a stable period (ADR-071 decision 5).

Available inputs:

| Term | Source | State |
|---|---|---|
| Orion managed value | `portfolio.managedHouseholdValue` | Available |
| eMoney assets | `plan.total_assets` | Available — **plan-level aggregate, not decomposable** |
| eMoney liabilities | `plan.total_liabilities` | Available — aggregate; no line items |
| Insurance cash value | `plan.insurance_cash_value` | `null` — pending metadata |
| Home / real estate | `plan.home_real_estate_value` | `null` — pending metadata |

Rules ([ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns)):

- Do **not** use `plan.net_worth` as the served headline. It is read for reconciliation only and
  logged when it diverges from the computed value.
- Whether `plan.total_assets` already contains the Orion-managed book is **unresolved**. Until it is,
  the composition strategy is `unknown` and net worth, total assets and total liabilities are
  **omitted** rather than served — PL-02's own rule, and hard constraint 4.
- Insurance cash value and home value are additive terms; their absence does not block net worth.

### The one question that unblocks PL-02

> **Does `FinancialPlan.Total_Assets__c` include the Orion-managed accounts that also appear in
> `portfolio.financialAccounts[]`?**

Yes → `emoney_includes_managed`. No → `emoney_excludes_managed`. Both branches are built and tested;
the answer is a configuration change, not a code change.

> **Answered differently, 2026-10-21.** Callaway computes the composition in Salesforce instead and
> publishes the result as `householdNetWorth` (§5.1). The question is moot once ADR-071 is Accepted.

---

## 6. Outstanding from Callaway

These are consumption gaps, not build gaps. E08 ships without them; each one is picked up by the
existing adapter when it arrives.

| # | Gap | Affects | Asked |
|:--:|---|---|---|
| 1 | **Linked accounts.** ~~No array, no `Linked_Account__c`, no mapping.~~ Delivered as `financialPlanning.planningAccounts[]` (`Planning_Financial_Account__c`), a separate array from `financialAccounts[]`, and read by middleware | PL-08, PL-09, and the eMoney half of NW | 27 Aug — delivered |
| 2 | **`matchedFinancialAccountId` on eMoney account rows** — Salesforce matches on the unmasked numbers and marks the row; middleware excludes it. **Not** a bare `isManaged` boolean: that reads `true` on `"Outside Account"` custodians today, so acting on it would hide real held-away accounts | [ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce) | 2 Sep |
| 2b | **Match key definition** — account number alone is not unique across institutions. Number + institution; a false positive hides a real held-away account, a false negative only shows a duplicate | ADR-061 | 2 Sep |
| 2a | **Confirm the unmasked eMoney account number reaches Salesforce.** [data-model.md §4.5](/03-data/data-model/) specifies no account-number field — if it does not sync, neither side can match and #2 has no mechanism | ADR-061 premise | 2 Sep |
| 3 | **Relink URL** on broken linked accounts. *Withdrawn if [ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components) is Accepted: relink runs in eMoney's Connection Management component, with no per-row URL* | PL-09 | Arrives with #1 |
| 4 | **Planning allocation** — no rollup and no per-account eMoney holdings to compute one from | PL-03 (serves `unavailable`) | Open |
| 5 | **eMoney WebView URL** for institution linking. *Withdrawn if [ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components) is Accepted: eMoney supplies UI Components, not a hosted URL. Nothing replaces it here: middleware finds the client's eMoney id by email in eMoney* | PL-10 | Client / eMoney |
| 6 | **Itemized expense fields** — `Expense_Name__c`, `Subcategory__c`, `Annual_Amount__c`, `Period_Start__c`, `Period_End__c`, `As_Of__c` all serialized `null` | PL-06 itemized mode | Open |
| 7 | **`Insurance_Cash_Value__c` / `Home_Real_Estate_Value__c`** serialized `null` | ADR-038 / ADR-043 NW terms — not middleware terms under ADR-071 (§5.1 d) | Open |
| 8 | **Goal status and expense category vocabularies** — picklists do not match the declared enums | PL-06, PL-07 fidelity | Open |
| 9 | **Percent scale** — doc says 0–1, live portfolio responses returned percentage-scaled | every E08 percent field | 12 Aug — unanswered |
| 10 | **Net-worth dates** — a source date for `householdNetWorth`, and `plan.as_of` populated | PL-02, all three figures ([ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce), §5.1 a–b) | 21 Oct |

Missing fields authorize `unavailable` / hidden sections and fixture-backed demo — **not invented plan
data** ([AGENTS.md](/agents/) hard constraint 4).

---

## 7. Test data (sandbox)

| Household | Purpose |
|---|---|
| A — active `FinancialPlan`, goals and expenses populated | PL-01, PL-04–PL-07 happy path |
| A — with a linked account in `broken` state | PL-09 — fixture-backed until §6 #1 lands |
| B — planning flags off | Tab hidden |
| C — no `FinancialPlan` (`plan: null`) | Tab hidden |

As of 10 August both available test households (`001Vr00000umom6IAA` Campfield,
`001Vr00000umqIPIAY` Radel) returned `financialAccounts: []` with null portfolio rollups. A household
with real planning data is a prerequisite for any live demo.

---

## 8. Done when

- [ ] `FinancialPlan` readable with non-null plan fields for a demo household
- [ ] Goals and expenses readable, or explicitly empty
- [ ] Net-worth composition question (§5) answered
- [ ] Linked-account entity delivered as a separate array, with the disjointness guarantee stated (§6 #1, #2)
- [ ] Relink URL present on broken rows
- [ ] Planning flags togglable
- [ ] eMoney WebView link URL available for **PL-10**
- [ ] Percent scale confirmed (§4)
