---
title: "Discovery Spec Bundle — CHANGELOG"
---

Versions align with [VERSION](/VERSION).

---

## [Unreleased]

### 2026-12-08 — E07: UMA sleeves as accounts (OP-120)

Each UMA sleeve is an account of its own; a UMA's custodial account is never shown; a sleeve is named by
its Orion model and a registration by its type; the household allocation is the sum of the visible
accounts. Replaces the interim 2026-10-27 decision that folded sleeves into the custodial account. No
contract shape change. See the [E07 changelog](/05-specs/07-portfolio/changelog/).

### Recorded 2026-12-04 — built in middleware, missing from the bundle

Code ahead of contract, written down as dated notes beside the earlier text, which is unchanged.

- **ADR-065 — New articles and documents arrive on the bell, not by push** (Accepted 2026-09-15,
  amended 2026-10-27 and 2026-10-30). New E10 stories **AR-15** (`insight_published`) and **AR-16**
  (`document_uploaded`); one document alert per document, `POST /api/v1/documents/{id}/seen` and
  `Document.isNew`; Home `actionRequired` carries the action types only, while the badge counts
  everything. ADR-016 and ADR-032 notes; NFR-02 and NFR-05 amended. See the
  [E10](/05-specs/10-alerts/changelog/), [E09](/05-specs/09-documents/changelog/),
  [E06](/05-specs/06-insights/changelog/) and [E04](/05-specs/04-home/changelog/) changelogs.
- **ADR-052 — invite and reset tokens travel in the URL fragment** (2026-11-18):
  `https://{mobile-host}/invite/#{token}`, `/reset/#{token}`. See the
  [E02 changelog](/05-specs/02-users/changelog/).

### Changed

- **E09 DOC-06 — the upload's file name is sent explicitly** (2026-10-21). `POST /api/v1/documents`
  takes an optional text field `fileName`, stored exactly as sent; it may rename the file but not
  change its extension (`400 invalid_file_name`). Without it, the file part's name is decoded once, as
  before. See the [E09 changelog](/05-specs/09-documents/changelog/), which also records that the
  E09 versions middleware cites (1.3.0–1.5.0) are missing from this repository.
-
 **PL-06 — expenses list every life phase** (2026-10-21). Line items carry every active named
  row; the header totals and category summaries still count only the phase covering `dataAsOf`, a
  rule that was in middleware code and is now stated in the story. Open: line items carry no period,
  so the client cannot tell which one the header counts. See the
  [E08 changelog](/05-specs/08-planning/changelog/).

### Proposed

- **ADR-071 — Net worth is calculated in Salesforce** (2026-10-21). PL-02 serves
  `portfolio.householdNetWorth` (Orion AUM in Salesforce + eMoney net worth less `managed_in_orion`
  accounts) and the eMoney plan's `total_assets` / `total_liabilities` as published, each on its own
  source date and independently of the others. Supersedes
  [ADR-060](/01-constitution/constitution/#adr-060--net-worth-is-composed-from-the-figures-the-resource-returns)
  whole and the "middleware computes" intent of
  [ADR-038](/01-constitution/constitution/#adr-038--net-worth-calculation); rewrites
  [AGENTS.md](/agents/) hard constraint 6. See the [E08 changelog](/05-specs/08-planning/changelog/).
  Classified **major** for E08; bundle version to be set when reissued.

- **ADR-070 — Preview eligibility is decided in Salesforce** (2026-10-21). Who may open an advisor
  preview follows access to the "Invite Client to App" component, enforced in Salesforce; middleware
  no longer checks the acting user against the household's advisory team. Supersedes
  [ADR-063](/01-constitution/constitution/#adr-063--the-person--household-link-is-primary_account__pc-not-parentid)
  clause 4 on acceptance. Amends E03 NFR-04, CFG-02, `salesforce.md` §3.1/§4 and the
  `preview-session` contract — see the [E03 changelog](/05-specs/03-configuration/changelog/).
  Classified **major** for E03 (a weakened access rule); bundle version to be set when reissued.

---

## [1.0.0] — 2026-07-17

Discovery Spec Bundle lock — PRD, constitution ADRs, architecture, data-model, integrations, feature specs, and engineering proposal for Phase 1 client sign-off and build handoff.
