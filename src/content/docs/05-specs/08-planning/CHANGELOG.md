---
title: "E08 Planning — Package Changelog"
---

## Unreleased — the replaced PL-08, PL-09 and PL-10 text is back, struck through, 2026-12-04

**Editorial; no behaviour or contract change.** The ADR-072 change (2026-11-18) and the refresh
change (2026-11-26) rewrote these stories in place. The banners said the previous text stands until
ADR-072 is Accepted, but the text itself was gone. It is restored, struck through, before the text
that replaces it:

- **PL-08 Salesforce** — `Linked_Account__c` and "No source exists today", marked *superseded
  2026-11-26*: Callaway delivered `Planning_Financial_Account__c`.
- **PL-09** — the relink-URL behaviour, its two edge cases and its Salesforce lines, marked
  *replaced on acceptance of ADR-072*.
- **PL-10** — the WebView-URL behaviour and its Salesforce lines, marked the same way; the
  `Linked_Account__c` rows line as *superseded 2026-11-26*.
- **openapi.yaml** — the info description ("Link and relink via eMoney WebView") and the PL-10 text
  of `link_unavailable`, each followed by its proposed replacement. `info.version` unchanged.

## Unreleased — a goal's eMoney id can be longer than 64 characters, 2026-12-02

**[data-model.md §4.2](/03-data/data-model/) `emoney_goal_external_id`: string(64) → string(255).**
The field was declared at 64 while Salesforce serialized it as `null`. Salesforce now sends it, and
in the sandbox on 2026-12-02 one household (`001Vr00000umhsxIAA`) sent 56 goals whose ids are two or
three ids joined by `:` — 55 of them 84 to 110 characters. Middleware's column was 64, so storing
that household's plan failed, and with it every household projected in the same pass.

- 255 is the longest a Salesforce text field can be, so no value Salesforce can store is refused.
  The real length of `FinancialGoal.eMoney_External_ID__c` is a question for Callaway.
- The id stays opaque: stored as sent, never parsed. Its parts are not described, because nothing reads
  them.
- **No behaviour or contract change.** The id is not in openapi.yaml and no story reads it.

## Unreleased — refresh linked accounts after a change, 2026-11-26

**Accounts a client links appear the same day, not after the daily sync.** Callaway's 26 November
API design adds `account-actions` `refreshEmoney`, the household's **Refresh eMoney** job. When the
linking page reports a change, the app calls `POST /planning/linked-accounts/refresh` once as the
screen closes; middleware asks Salesforce to queue the refresh and answers 202.

- **PL-10, PL-09** — the refresh call; 403 `feature_disabled`, 403 `link_unavailable` (impersonated,
  or Salesforce `409`: no eMoney id or a shared one), 503 `link_service_unavailable`.
- **Two settings, off by default**, until Callaway says how long the job takes and how often it may
  run: `Planning__EmoneyRefreshCooldownMinutes` (a repeat within it is 202 with no Salesforce call)
  and `Planning__EmoneyRefreshPlanningDelayMinutes` (that household's planning is synced that long
  after the refresh, not at the next hourly pass).
- **openapi.yaml 1.5.0, additive** — the route; `link_service_unavailable` declared on it.
- **salesforce.md** — §2.1 `refreshEmoney`; §6 #1 linked accounts marked delivered
  (`planningAccounts[]`), and PL-08's "no source exists today" replaced.

## Unreleased — linking runs in eMoney's UI Components, 2026-11-18 (ADR-072, Proposed)

**PL-09 and PL-10 stop waiting for a hosted URL that eMoney does not offer.** eMoney supplies
linking as UI Components: web components that run in a page we host and call eMoney directly with a
token scoped to one eMoney user. Minting that token needs OnePoint's private key, and nothing in
Salesforce carries the client's eMoney id, so middleware makes two direct eMoney calls: a client
search by email in the Planning API (once per client; the id is stored), and the token. That is a
change to the "no eMoney API call" rule, so it is proposed as
[ADR-072](/01-constitution/constitution/#adr-072--emoney-linking-runs-in-emoneys-ui-components)
and nothing is built until it is Accepted.

### What changed (proposed)

- **PL-10** — Add Accounts Dialog component in a WebView, session from `POST /planning/link-session`,
  bank OAuth in the system browser, back through an app deep link, early token refresh. The eMoney id
  is found by an exact email match, and never picked among several. New edge cases:
  `link_unavailable` when there is no match or more than one, spouses, 503
  `link_service_unavailable`, a token expiring mid-request, a refused bank login, `connection-failed`
  on MFA.
- **PL-09** — Connection Management component on the same session. No per-row relink URL.
- **NFR-04** — the components send bank credentials to eMoney directly; the eMoney token is a
  credential.
- **openapi.yaml 1.4.0, additive** — `POST /planning/link-session`, `LinkSession`,
  `link_service_unavailable` (503). `link-institution`, `WebViewHandoff` and `LinkedAccount.relinkUrl`
  deprecated; none was ever served with data.
- **salesforce.md §6** — #3 (relink URL) and #5 (WebView URL) withdrawn. Nothing new is asked of
  Callaway.
- Outside the pack: ADR-072, a pointer under ADR-025, [emoney.md](/04-integrations/emoney/)
  §3.1, [data-model.md](/03-data/data-model/) §1.2 (`emoney_client_id`),
  [01-overview.md](/05-specs/08-planning/01-overview/) §4 and §5.

- **Amended 2026-11-19: enrolment.** eMoney's *Integrating AggApi with Existing Planning Clients*
  requires a found client to be added to OnePoint's aggregation application before a user token
  works. Middleware does so once per client, before storing the id: `PUT users/application/{id}`,
  and on a 404 `POST users` with `userId` only. It never creates a Planning client.
- **Amended 2026-11-19: credentials, proved on beta.** The value first taken for the UI ClientId is
  eMoney's Components API Gateway Key. `LinkSession.apiKey` is that key (description only, no shape
  change); the API key middleware uses for its own calls never reaches the device. eMoney issued a
  separate UI Components ClientId, which mints `AggApiUser`; the main ClientId is refused that scope.
  The real components ran on beta with that token, the Components API Gateway Key and the Planning
  client id as the user id.
- **Amended 2026-11-24: a refused token is settled once, not on every refresh.** When eMoney refuses
  the stored id, middleware searches once. A different id replaces it. The same id is 403
  `link_unavailable` (not 503), the refusal is recorded (`client_users.emoney_link_refused_at`), and
  for 15 minutes the client gets 403 with no eMoney call. Before this, the same refused user cost a
  search, an enrolment and two token calls on every refresh, and the app was told to retry. Until
  eMoney names the error for an unknown user, every token error is 503 and the id is kept; reading
  `invalid_grant` as that error is withdrawn. Contract: the `link_unavailable` description only.

### Open

All are listed in ADR-072: whether this needs a change order under ADR-025 (OnePoint); `redirectUri`,
which error means an unknown user, and whether the Planning client id is the aggregation user id for
clients enrolled some other way (eMoney); spouses (eMoney, OnePoint); who hosts and builds the
components page (OnePoint, Neopix).

## Unreleased — expenses list every life phase, 2026-10-21

**PL-06's line items stop being cut to the current phase.** A plan states its life phases as
separate active rows with adjoining periods ("Pre Retire Living Expense" to 2048, "Post Retire
Living Expense" from 2048). Middleware already counted only the phase covering `dataAsOf` in the
header — summing every phase doubles a household's outflow — but the rule was in code only, and it
cut the list as well. Callaway saw three rows in `/financial-accounts` and two in the app: the
missing one was a phase starting in 2035.

### What changed

- **PL-06** — header totals and category summaries count the current phase; line items list every
  active named row. Three edge cases added: items not adding up to the header, an absent period
  bound is open, only a later phase named.
- **openapi.yaml `PlanningExpensesResponse`** — descriptions on `annualLivingExpense`, `categories`
  and `items`. No field, type or `required` change; the version is left for the ADR-071 reissue.
- Outside the pack: [data-model.md](/03-data/data-model/) §4.3 `period_start` / `period_end`
  — no longer "serialized `null` today"; the sandbox payloads carry them.

### Open

- **The client cannot tell which item the header counts.** `ExpenseLineItem` has no period, so with
  two phases the list reads as 300,000 under a 150,000 header. Options: add `periodStart` /
  `periodEnd` (or a `current` flag) to `ExpenseLineItem` — additive, minor — or have the app present
  items without implying they sum to the header. OnePoint / app team to decide.
- **PL-06 "itemized mode unavailable today" is stale.** The sandbox payloads carry `name`,
  `subcategory`, `annual_total` and the periods, and middleware serves itemized from real data.
  Not changed here; §6 #6 in [salesforce.md](/05-specs/08-planning/05-contracts/salesforce/) needs the same review.

## Unreleased — net worth is calculated in Salesforce, 2026-10-21 (ADR-071, Proposed)

**PL-02's net worth stops being computed in middleware.** Salesforce now publishes
`portfolio.householdNetWorth` — the Orion AUM held in Salesforce plus eMoney's net worth less every
planning account marked `managed_in_orion` — and Callaway named `financialPlanning.plan.total_assets`
/ `.total_liabilities` as the source for assets and liabilities. Under
[ADR-071](/01-constitution/constitution/#adr-071--net-worth-is-calculated-in-salesforce) middleware
serves all three as published.

Why now: on 2026-10-20 the Azure preview served no net worth, assets or liabilities for a sandbox
household whose response carried all three (middleware issue #5). Two guards each withheld them —
ADR-060's composition strategy defaulting to `unknown`, and a null `plan.as_of` with NFR-02 requiring a
date. Salesforce computing the composition removes the first. **It does not remove the second**: that
household's figures stay withheld until Callaway supplies the dates below.

### What changed

- **PL-02** — net worth from `householdNetWorth`; assets and liabilities from the plan; each figure
  served or omitted on its own; the three are **not expected to reconcile** and are never adjusted to
  agree. New edge cases: net worth null, a real `0` liability vs an absent one, a figure with no source
  date, `dataAsOf` = the oldest source date served. The composition and insurance / home edge cases are
  withdrawn. The current rule is kept beside the new one, struck through, until acceptance. YTD change
  is omitted under the new path (it describes eMoney's net worth, not the new headline).
- **Rollback (ADR-071 decision 5)** — the ADR-060 calculation stays selectable through the existing
  composition setting, which gains `salesforce_calculated` as its new default. Withdrawing a wrong
  `householdNetWorth` is a configuration change, not a release. Removed after a stable period agreed
  with OnePoint. It restores nothing visible while `plan.as_of` is null.
- **openapi.yaml `NetWorth`** — `required` reduced to `[dataAsOf]`; `netWorth`, `totalAssets` and
  `totalLiabilities` each described with source, omission rule and the reconciliation warning.
- **salesforce.md** — §1 PL-02 row; §2 `portfolio` row; §5 split into §5.1 (Salesforce-calculated,
  with seven asks) and §5.2 (current until acceptance, then rollback only); §6 #10 added.
- Outside the pack: ADR-071 added and ADR-038 / ADR-060 annotated in the constitution;
  [AGENTS.md](/agents/) hard constraint 6; [data-model.md](/03-data/data-model/) §4.1
  plan rows; [emoney.md](/04-integrations/emoney/), [orion.md](/04-integrations/orion/),
  [salesforce.md](/04-integrations/salesforce/) `portfolio` fields;
  [status.md](/04-integrations/status/) composition row; [01-overview.md](/05-specs/08-planning/01-overview/).

### Open, before acceptance

| Item | Owner |
|---|---|
| Source date for `householdNetWorth` | Callaway |
| `plan.as_of` populated (null on the household in issue #5) | Callaway |
| Confirm the 9,920.78 gap is Orion's value of the managed accounts minus eMoney's | Callaway |
| Whether insurance cash value and home value are in `householdNetWorth`; its source field | Callaway |
| A YTD change on the same basis as `householdNetWorth` (omitted until then) | Callaway |
| Confirm `plan.total_assets` includes the Orion-managed accounts — sets the rollback value | Callaway |
| Date rule for a missing source date: strict, or sync-time fallback — for every monetary figure, expenses included | OnePoint |
| Accept Assets − Liabilities ≠ Net Worth on screen, with or without a label | OnePoint |
| Accept the Salesforce-held Orion AUM rather than a live Orion read at login | OnePoint |
| The stable period after which the rollback is removed | OnePoint |

### Versioning — proposed, apply on acceptance

- **OpenAPI `info.version` 1.1.0 → 2.0.0.** Three response fields stop being required: a client that
  relied on them arriving together can now receive one without the others. Under the versioning policy
  that is a change an existing conforming client may fail on — **major**.
- **Spec version** — major, for the same reason and because ADR-071 redefines an Accepted obligation
  (ADR-038's "middleware computes"), which the policy classes as major.
- Bundle `VERSION` — unchanged until reissued.

Middleware: not yet built. `Planning:NetWorthComposition` gains `SalesforceCalculated` (the new
default); `NetWorthCalculator` stays behind the old values for rollback until the follow-up removes it.
Issue #5's acceptance criteria apply: a regression built from the captured household, then deployed and
browser verification.
## 1.3.0 — 2026-11-09

**No plan, no expenses and no goals each get their own 403 code.** The app could not tell "eMoney not
linked yet" from "the plan has no expense rows": both answered `403 feature_disabled`, "Planning is not
available for this household.", because PL-01 required a missing plan to look exactly like planning
switched off and PL-06 / PL-07 reused the same outcome for an empty section.

- **PL-01 amended:** no plan answers `no_plan`. The tab UX may stay as for `planning_enabled` false;
  the code is what changes. The original rule hid enrollment from the response body, but the only
  reader is the client about their own household, and the app needs the distinction.
- **PL-06:** a plan with no expense rows answers `no_expenses`. **PL-07:** no goals answers `no_goals`.
- **Contract 1.3.0:** the `Forbidden` response lists the codes and declares the `{ code, message }`
  body the middleware has always returned. Status unchanged (403); additive for a client that reads
  only the status, and a client that matched `feature_disabled` for these cases must add the new codes.

## 1.2.0 — 2026-11-09

**Source and As of under every planning widget.** Callaway added `dataSource` to both sections of
`/financial-accounts` (`financialPlanning.dataSource` = `"eMoney"`, `portfolio.dataSource` = `"Orion"`).
Every planning section now carries a required `sourceLabel` read from it, so a change of wording is
Callaway's to make and needs no middleware release. Rules in
[02-specify.md Source and As of](/05-specs/08-planning/02-specify/#source-and-as-of); contract 1.2.0.

- **Label.** Planning sections take `financialPlanning.dataSource`; Salesforce-composed net worth
  (ADR-071) takes `portfolio.dataSource`; middleware-composed net worth (ADR-060) is `Orion + eMoney`.
  Absent or blank falls back to a configured default (`eMoney`, `Orion`). The middleware stores what
  Salesforce sent and applies the default when it answers.
- **Date (behaviour change).** `plan.as_of` is null on every live household, so until now an undated
  figure was withheld or its date omitted. NFR-02 now dates it by the household's last planning sync and
  serves it; `dataAsOf` becomes required on `PlanProbability`, `MonteCarlo`, `FinancialGoal` and
  `LinkedAccount`. The app explains on screen that such dates are sync dates. **ADR-071 decision 4**
  (withhold undated figures) is superseded on this point; the ADR text lives on
  `docs/net-worth-from-salesforce` and is amended there.
- **`NetWorth` required list corrected.** It listed `netWorth`, `totalAssets` and `totalLiabilities` as
  required while ADR-060 decision 3 (and ADR-071) omit each one it cannot serve, which the middleware
  already does. Now only `dataAsOf` and `sourceLabel` are required. Documentation of existing behaviour.
- **`GET /planning/net-worth` declared.** The book-wide read Salesforce calls with the service
  credential has been served since 2026-10; code ahead of contract, now written down.

## 1.1.1 — 2026-09-13

**Three fields stop being `required`.** `ExpenseLineItem.categoryType` (PL-06), and
`FinancialGoal.fundedPct` and `FinancialGoal.status` (PL-07). The code already serves all three as
absent when the source does not supply a value it can map, and on the live Salesforce captures that is
**every goal in both households**.

These are **amendments, not behaviour changes.** Every status and every nullability below is what
middleware already returns and has returned for some time, verified against the code during the
2026-09-13 completion audit. What was missing was the declaration. Filing them changes no C# and no
client-visible behaviour; it stops the contract describing an API that does not exist.

Each was found by the same mechanism: a Swagger annotation pass on 2026-09-12 filled in the responses
the generated document had never carried, and the field-level comparison against these packs found
where the two disagreed.

### The direction of the fix, and why it is this one

A `required` field the code sends as null has two possible corrections: relax the contract, or make
the code supply a value. For all three, supplying a value would mean inventing one.

- **`status`** is a *risk* status — `on_track` / `at_risk` / `off_track`. The live org sends
  **lifecycle** values (`not_started`, `in_progress`) which say nothing about whether a goal is on
  track, and no mapping has been agreed (`05-contracts/salesforce.md` §6 #8). Mapping `in_progress` to
  `on_track` would tell a client they are on track for retirement on the strength of a picklist nobody
  has mapped. The code refuses, correctly.
- **`fundedPct`** could be derived from funded and target amounts. **NFR-03 forbids it** — a funded
  percentage the plan did not state is an invented financial figure, and AGENTS.md hard constraint 4
  says so in general terms.
- **`categoryType`** is sourced from `PartyExpense.Type`, a spend category (`housing`) on a different
  axis from the planning classification declared here. Only the three contract values map.

Each property now carries the reason on the field itself, so the next reader does not have to find it
in a C# comment. The `status` enum is **unchanged**: adding `not_started` would put a lifecycle value
into a risk vocabulary and make the mismatch permanent instead of visible.

### What this does not fix

**PL-03's `dataAsOf`** is still a real defect and is **not** addressed here. `PlanningService.Allocation()`
serves `overview.AsOf` directly while the envelope three lines above it uses `overview.AsOf ?? syncedAt`.
`plan.as_of` is null on both live households, so the field is absent where the contract requires it.
That one is a code fix, not an amendment — the contract is right and the code is wrong.

### Versioning

OpenAPI `info.version` **1.0.0 → 1.1.0**. Minor, and worth being explicit that this is **not** breaking
in the direction that matters: removing a name from `required` cannot break a client that was already
receiving the field, and it correctly describes clients that were already receiving nothing.

Pack version and bundle `VERSION` unchanged.

## 1.1.0 — 2026-09-02

Source correction ahead of build. **No acceptance criterion changed** — every behaviour below is the
pack's own existing error-and-edge rule, now pointed at the resource Callaway actually built.

- **Sources restated** from custom objects (`Planning_Overview__c`, `Financial_Goal__c`,
  `Expense_Item__c`) to standard FSC objects (`FinancialPlan`, `FinancialGoal`, `PartyExpense`) behind
  one bulkified resource, `POST /services/apexrest/mobile/v1/financial-accounts` — per Callaway's
  26 August mobile API design revision. `02-specify.md` story `Salesforce:` lines,
  `05-contracts/salesforce.md` and `data-model.md` §4 updated.
- **[ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns) (Proposed)** — net worth recomposed from the figures the resource
  returns. Reopens the formula clause of ADR-038, whose `Σ eMoney held-away accounts` term assumes a
  decomposition the resource does not provide. Adds the `unknown` strategy that omits rather than
  guesses. **PL-02**.
- **[ADR-061](/01-constitution/constitution/#adr-061--orion--emoney-de-duplication-is-enforced-in-salesforce) (Proposed)** — Orion/eMoney de-duplication enforced in Salesforce, per the
  27 August agreement with Callaway. Reopens the mechanism clause of ADR-011; middleware verifies
  disjointness instead of matching account numbers it cannot receive. **PL-08**.
- **Type and vocabulary repair documented** — `target_year` arrives as a string; goal `status` and
  expense `category_type` arrive as picklists that do not use the declared enums; `is_active` arrives
  as a string. Middleware translates and logs; it does not coerce silently.
- **Open percent-scale discrepancy recorded** — doc specifies 0–1 decimals, live portfolio responses
  returned percentage-scaled values (12 Aug testing).
- **Outstanding-from-Callaway list** added as `salesforce.md` §6, mirrored in
  [status.md](/04-integrations/status/). These are consumption gaps, not build gaps: E08 ships
  fixture-backed and picks each up as configuration on arrival.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.
