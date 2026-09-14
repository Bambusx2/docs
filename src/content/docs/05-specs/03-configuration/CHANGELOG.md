---
title: "E03 Configuration — Package Changelog"
---

## 1.1.0 — 2026-09-13

**`GET /api/v1/config` declares `304`.** CFG-01's first acceptance criterion says middleware returns
the effective flags on that route *"per openapi.yaml"*, and the route has answered a conditional GET
since it was built — a strong `ETag`, and `304` to a matching `If-None-Match`. The contract declared
`200` and `401` only.

These are **amendments, not behaviour changes.** Every status and every nullability below is what
middleware already returns and has returned for some time, verified against the code during the
2026-09-13 completion audit. What was missing was the declaration. Filing them changes no C# and no
client-visible behaviour; it stops the contract describing an API that does not exist.

Each was found by the same mechanism: a Swagger annotation pass on 2026-09-12 filled in the responses
the generated document had never carried, and the field-level comparison against these packs found
where the two disagreed.

### Why this one first

`/config` is polled on **every app foreground**, so `304` is the normal answer rather than an
exception. A client written against the old contract, treating any non-`200` as failure, either errors
on every wake or discards flags it is holding correctly. Of the drifts the audit found this was the
costliest, and it is the one that would have been hardest to diagnose from the client side.

The `ETag` response header is declared alongside it — a `304` a client cannot produce a validator for
is not implementable.

### Versioning

OpenAPI `info.version` **1.0.0 → 1.1.0**. Minor rather than patch: a new response on an existing
operation is additive for a conformant client but is new surface, and a client that did not handle
`304` was already broken against the deployed API.

Pack version and bundle `VERSION` unchanged — no behaviour was specified, only described.

## 1.0.4 — 2026-09-11

**One catalogue key added: `portfolio_performance_chart`.** It gates the new [E07 P-11](/05-specs/07-portfolio/02-specify/#p-11--see-the-performance-bar-chart)
two-bar performance chart (YTD, Last Year) under Asset Category Allocation, at household and account
level. Added to CFG-04, to `05-contracts/openapi.yaml` `EffectiveFlags`, and to the
`Mobile_Feature_Flags__c` map in `05-contracts/salesforce.md`.

**It is the first key in this catalogue that defaults *on*.** Every other key follows the
*absence is off* rule in `resolution.md` §2.3; this one resolves `true` for a household nobody has
configured. That is not a drafting slip — the client asked for it in writing: *"feature flag,
defaulted on"* (OnePoint scope decision, client email **2026-09-02**, Screen 3, confirmed by the
CEO). The Salesforce field must therefore be created with a **checked default**, and an absent field
resolves the key **on**, not off.

The Salesforce API name is **not invented here**. `Portfolio_Performance_Chart__c` is proposed for
consistency with the rest of the map and marked `(TBD)` until Callaway confirms it, per
[AGENTS.md](/agents/).

Authority note for auditors: the 2026-09-02 email was never posted to the project Slack channel, and
the Slack thread reads the other way on this decision. Slack is not a source for it — see
[07-portfolio CHANGELOG 1.1.0](/05-specs/07-portfolio/changelog/).

## 1.0.3 — 2026-08-27

**The ownership split is ratified.** [ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce)
is Accepted and supersedes the computation clause of ADR-018; `resolution.md` is no longer running
ahead of the ADR log. `01-overview.md` and `02-specify.md` CFG-01 now say Salesforce computes and
middleware masks — previously they said the opposite of the contract they link to.

**The wire shape is evidenced, not inferred.** New `resolution.md` §2.3 records the real payload:
`enabledFeatures`, a list of enabled feature **names** resolved per household. Three rules follow —
absence is *off*; names are Salesforce labels and reach a catalogue key only through a published
mapping whose upstream values do not yet match; `portfolio_provider` is **not carried by the list at all** and its route to middleware is an open question. An
unmapped label is logged and treated as off, never guessed.

**Book transfer resolved against Workshop 3**, which asked for a transferred book to “default to the
new advisor’s preferences”. `02-specify.md` had households keeping their overrides through a transfer,
contradicting the ceiling semantics in `resolution.md` §2.1 and [ADR-014](/01-constitution/constitution/#adr-014--feature-configuration-hierarchy)
point 4. The ceiling wins: the new advisor’s defaults apply at the next resolve, and nothing is
seeded into `Mobile_Feature_Flags__c` at activation.

Also: `salesforce.md` gains §1 and the ADR-049 obligations in §7 (`sf_effective`, Apex resolution
tests, dirty-marking, the label mapping); §5 no longer describes raw option values; the
“catalog default” fallback in §2.1 is replaced by *absence is off*, which it now is; `/config` is no
longer hedged as conditional; four Callaway items added to §9 and to `status.md`.

## 1.0.2 — 2026-08-09

Reassigned the merge in `05-contracts/resolution.md` from middleware to Salesforce, following the
Salesforce sync workshop of **2026-07-29** (Workshop 11, decision 3): the
platform / advisor / user hierarchy is calculated and stored in Salesforce, and middleware receives a
ready-to-use effective state rather than resolving multi-level logic.

**The algorithm is unchanged in substance — only its implementer moved.** Everything 1.0.1 established
about intersection semantics still holds; it is now a specification for Apex. §2 is split into §2.1
(Salesforce, producing `sf_effective`) and §2.2 (middleware, applying the platform mask).

Three consequences worth naming:

- **The platform layer stays with middleware** and is applied last, still winning when off — including
  over a firm-mandatory key. Only the binary knows which integrations exist, so no Salesforce value can
  enable one that is not in the build. Arithmetically identical to the old leading `platform → stop`
  step, and it is what keeps ADR-005's platform / configurable-option split intact.
- **Sub-flag gating is re-applied after masking.** A master key switched off by the platform must
  cascade to its sub-flags even though Salesforce saw it on.
- **Cache invalidation reverses.** Middleware no longer reads the firm or book tables and cannot infer
  how many households a book-level edit touches, so Salesforce must mark every affected household dirty
  in the change log. Recorded in §5.

Superseding ADR still outstanding: [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution)
(2026-06-30) still reads "Middleware computes on `/me`". Until it is written the ownership split is
agreed-in-meeting and not ratified — stated in the contract itself so the gap is not silent.

## 1.0.1 — 2026-07-31

Corrected the merge in `05-contracts/resolution.md` §2. Steps 3–5 implemented last-layer-wins
(`effective[k] = household[k]` when an override was present), which lets a household re-enable a
feature its advisor's book default has off. §1 of the same file, CFG-01 and ADR-018 all define the
merge as an intersection; the algorithm was the only place that disagreed, and the ADR governs.

Practical effect, and the case that surfaced it: when a household moves to a primary advisor who does
not carry a feature, that feature now switches off for the household at the next resolve, per ADR-014
point 4. Under the old algorithm an existing household override would have kept it on.

## 1.0.0 — 2026-07-17

Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md`. Overview is context and acceptance demo only.
