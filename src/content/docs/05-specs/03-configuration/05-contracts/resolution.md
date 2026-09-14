---
title: "E03 Configuration — Effective Flag Resolution"
---

> Purpose: Normative algorithm for merging platform + Salesforce layers into one effective flag map per household.  
> Global integration: [salesforce.md](/04-integrations/salesforce/) · [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution)  
> Owner: Callaway / Salesforce (firm · book · household merge) · Neopix / middleware (platform mask) · Consumers: Mobile, Salesforce preview  
> Behaviour: [../02-specify.md](/05-specs/03-configuration/02-specify/) CFG-01 · API: [openapi.yaml](/05-specs/03-configuration/05-contracts/openapi/) · ADRs: [ADR-005](/01-constitution/constitution/#adr-005--platform-feature-flags-vs-salesforce-configurable-options) · [ADR-014](/01-constitution/constitution/#adr-014--feature-configuration-hierarchy) · [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution) · Overview: [../01-overview.md](/05-specs/03-configuration/01-overview/)

Mobile never merges layers. **Salesforce** merges the three configurable-option layers it owns and
publishes one effective map per household; **middleware** applies the platform mask over that map
before serving `/me`, `/config` and preview.

---

## 1. Layers

| Layer | Source | Computed by | Role |
|---|---|---|---|
| Firm-mandatory | `Firm_Feature_Policy__c` | Salesforce | Always ON when `is_mandatory` |
| Book defaults | `Advisor_Book_Feature_Defaults__c` | Salesforce | Baseline for advisor’s book / new households |
| Household overrides | `Mobile_Feature_Flags__c` | Salesforce | Per Orion child household |
| Platform | Middleware / deploy config | Middleware | What the binary and integrations support |

```text
Salesforce
    firm-mandatory (on wins over advisor off)
        ∩
    book defaults
        ∩
    household overrides
        → SF effective map, per household

Middleware
    SF effective map
        ∩
    platform (off wins)
        → effective flags → /me | /config | preview
```

The platform layer is applied **last and still wins when off** — including over a firm-mandatory
key. Only the binary knows what it supports: no Salesforce value can enable an integration that is
not in the build. Applying it as a trailing mask is arithmetically identical to the original
leading `platform → stop` step ([ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution)),
and it is what keeps the platform layer out of Salesforce ([ADR-005](/01-constitution/constitution/#adr-005--platform-feature-flags-vs-salesforce-configurable-options)).

Boolean “enabled” semantics: a feature is shown only when **every** applicable layer allows it, except firm-mandatory which **forces on** even if household/book say off.

Enum keys (e.g. `portfolio_provider`): Salesforce stores and returns the chosen value; middleware
validates it against the platform-allowed set and falls back to the platform default when the
combination is unsupported (`orion` for this delivery). An enum key carries a *value*, not an
on/off state — a payload that lists only enabled keys cannot express it, and one that does so is
not implementing this catalog.

---

## 2. Algorithm (normative)

### 2.1 In Salesforce — `sf_effective`

For each known catalog key `k` (CFG-04):

1. If firm policy marks `k` mandatory → `sf_effective[k] = true`. **Stop** for booleans.  
2. Else `sf_effective[k] = book ∧ household`, where  
   - `book` = `book_defaults[k]` when the advisor has a value for `k`, else **off** — absence is the only expression of *off* (§2.3) and no key defaults on;  
   - `household` = `household_overrides[k]` when the household has a value for `k`, else `true` — an absent override adds no restriction of its own.  
3. If `k` is a sub-flag (e.g. `planning_goals`) and master (`planning_enabled`) is false in `sf_effective` → `sf_effective[k] = false`.

The result is one map per household, returned on every household-scoped read. Middleware does not
recompute it and does not read `Firm_Feature_Policy__c`, `Advisor_Book_Feature_Defaults__c` or
`Mobile_Feature_Flags__c` directly for this purpose.

**A later layer can only restrict, never re-enable.** An advisor whose book default has `k` off cannot have `k` on for any household, whatever that household's row says. The book layer is a ceiling, not a starting value.

That is what [ADR-014](/01-constitution/constitution/#adr-014--feature-configuration-hierarchy) point 4 rests on: when a household moves to a new primary advisor, the new advisor's book defaults apply at the next resolve, so a feature the new advisor does not carry switches off for that household — no migration step and no stored value to recompute.

### 2.2 In middleware — `effective`

1. `effective[k] = sf_effective[k] ∧ platform[k]`. A key absent from `sf_effective` is `false`, not
   `true` — a key the catalog does not carry is not a key the app may show.  
2. If `platform[k]` is false / unsupported → `effective[k] = false` (enum: platform default `none`),
   **whatever `sf_effective` says**, including a firm-mandatory `true`.  
3. Re-apply sub-flag gating after masking: if a master key is `false` in `effective`, every sub-flag
   under it is `false` — a platform-off master must cascade even though Salesforce saw it on.

V2 keys (`documents_docusign`, etc.): platform default **false** until release — held in the platform
layer, so a key can be published in the Salesforce catalog before the binary is ready to honour it.

> Corrected 2026-07-31. The household step previously read `effective[k] = household[k]` when a
> household override was present, which is last-layer-wins and lets a household re-enable a feature
> its advisor's book default has off. That contradicts §1 above, [CFG-01](/05-specs/03-configuration/02-specify/#cfg-01--gate-the-app-on-effective-feature-flags),
> and [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution),
> all three of which define the merge as an intersection. The ADR governs.

> Reassigned 2026-08-09, effective from the Salesforce sync workshop of **2026-07-29**, which
> decided that the platform / advisor / user hierarchy is *"calculated and stored within Salesforce
> rather than the middleware"*, so that middleware receives a ready-to-use effective state instead
> of resolving multi-level logic. The algorithm above is unchanged in substance — only its
> implementer moved. Everything the 2026-07-31 correction established about intersection semantics
> still holds; it is now a specification for Apex rather than for middleware.
>
> Provenance, stated plainly because the two halves are not equally sourced: the **three levels**
> are corroborated by the Workshop 4 transcript (the RMD example — a feature defaulted on
> across an advisor's book and disabled for individual clients within it) as well as by the 29 July
> record. That **Salesforce performs the calculation** rests on the 29 July meeting summary alone,
> which is a Gemini paraphrase carrying its own accuracy disclaimer. No superseding ADR has been
> written at the time: [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution)
> (2026-06-30) still read *"Middleware computes on `/me`"*.
>
> **Ratified 2026-08-27** by [ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce),
> which supersedes the computation clause of ADR-018 and leaves its formula and intersection
> semantics intact. The ownership split described above is the baseline, no longer a proposal.

### 2.3 Wire shape — `enabledFeatures`

Salesforce publishes `sf_effective` as a list of **enabled feature names**, resolved per household:

```json
{
  "data": [
    {
      "requestedAccountId": "001Vr00000umhsxIAA",
      "accountId": "001Vr00000umhsxIAA",
      "accountName": "Anthony Rizzo Test Household",
      "enabledFeatures": ["Feature 1"]
    }
  ]
}
```

Three consequences, all normative:

- **Absence is off.** Only enabled names are listed and `enabledFeatures: []` is a valid answer
  meaning every configurable option is off for that household. There is no explicit `false`, so the
  payload alone cannot distinguish *off* from *name not recognised* — which is what makes the
  mapping rule below load-bearing rather than clerical.
- **Names are labels, not keys.** The list carries Salesforce picklist labels. `featureKeys` was
  proposed by Callaway *"since labels may be renamed over time"* and removed from the resource on
  14 Aug, so middleware translates. The translation is **implemented**: a name is accepted as itself,
  or with the `_enabled` suffix restored for a domain toggle (`portfolio` → `portfolio_enabled`),
  matched case-insensitively because these are field labels someone types in Setup. A capability that
  arrives without its domain toggle implies the domain is on, since Salesforce's master switch has no
  checkbox for some domains. An unmapped label is **logged, never guessed** and never passed to mobile
  as an unknown key.

  What is open is on the Salesforce side: the sandbox answers `Feature 1` … `Feature 5`, which name
  nothing gateable, so every domain resolves off for that household while it appears configured. The
  picklist values must be the catalogue's own names (or their unsuffixed form) before a live org
  resolves correctly.
- **`portfolio_provider` is not carried by this list at all, and that is unresolved.** It holds one of
  `orion` / `investnet` / `none` ([data-model.md](/03-data/data-model/) §2.3), and a list of
  enabled names is a boolean vocabulary with nowhere to put a three-valued setting. Middleware
  excludes it from the boolean catalogue for exactly this reason, so today it resolves through neither
  `enabledFeatures` nor the platform mask. **How the provider reaches middleware under this model is
  an open question with Callaway**, not a settled encoding. Do not assume a mutually-exclusive-names
  convention — nothing implements one.

The platform mask in §2.2 applies over the mapped result, unchanged.

---

## 3. Platform flag store

Implementation choice (env, config service, or DB) is delivery-owned. Requirements:

- Changeable without mobile store release.  
- Readable by middleware at resolve time.  
- Auditable who flipped a platform key for a release.

Examples: DocuSign binary, InvestNet provider support, unfinished tabs.

---

## 4. Caching

- Serve `/me` and `/config` from the last synced `sf_effective` map + the live platform map. The mask
  is cheap and runs per request; only `sf_effective` is cached.  
- Invalidate a household's cached `sf_effective` when SF sync reports that household changed. Firm
  and book edits change many households at once — Salesforce must mark every affected household
  dirty, since middleware no longer sees the firm/book tables and cannot infer the fan-out.  
- A platform key flipped at deploy takes effect immediately for every household without a sync,
  because the mask is applied at read time.  
- Preview sessions resolve at session start (and may refresh on interval ≤ 60s).

---

## 5. Done when

**Salesforce (§2.1)**

- [ ] `sf_effective` returned per household on household-scoped reads  
- [ ] Apex tests cover mandatory-on, book-off-beats-household-on, absent household row, sub-flag gating  
- [ ] Firm or book edits mark every affected household dirty in the change log  
- [ ] **Label → catalogue-key mapping published and version-controlled** — the sandbox answers `Feature 1` … `Feature 5`; nothing resolves to a CFG-04 key until this exists (§2.3)  
- [ ] Renaming a picklist label is treated as a breaking change to that mapping, not an edit — absence reads as *off*, so a rename silently disables a feature  
- [ ] Catalog keys match CFG-04 / [data-model.md §2.3](/03-data/data-model/). **`portfolio_provider` is excluded** — it is three-valued and this list is boolean; its carrier is an open question (§2.3)  

**Middleware (§2.2)**

- [ ] Unit tests cover platform-off beating firm-mandatory-on, absent key → false, sub-flag cascade after masking  
- [ ] Unmapped label → logged and treated as off, never guessed (§2.3)  
- [ ] `/me.flags` === `/config.flags` for same session  
- [ ] Preview uses identical function  

**Joint**

- [x] [ADR-018](/01-constitution/constitution/#adr-018--effective-feature-flag-resolution) superseded to record the 2026-07-29 ownership split — [ADR-049](/01-constitution/constitution/#adr-049--feature-flag-resolution-moves-to-salesforce) Accepted 2026-08-27  
