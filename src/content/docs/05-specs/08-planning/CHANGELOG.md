---
title: "E08 Planning — Package Changelog"
---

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
