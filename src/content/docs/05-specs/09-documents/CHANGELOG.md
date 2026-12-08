---
title: "E09 Documents — Package Changelog"
---

## Unreleased — documents are marked seen one by one, 2026-10-27 and 2026-10-28, recorded 2026-12-04

**Built in middleware, written down here only now.** Code ahead of contract; the earlier text is
unchanged. Part of [ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)
as amended — the per-document `document_uploaded` alert,
[10-alerts AR-16](/05-specs/10-alerts/02-specify/#ar-16--see-a-new-document-in-my-vault).

- **New `POST /api/v1/documents/{documentId}/seen`** (2026-10-27). The app calls it when the client
  opens a document. `204` (also when already seen), `401`, `403` `feature_disabled` or
  `document_seen_impersonated`, `404` `document_not_found` (another household's document included).
  Per person: a spouse keeps their own. Added under **DOC-05**.
- **`Document.isNew`** (2026-10-28), always present: not yet opened by this person, by the alert's own
  rule, so a row marked new and an open alert agree. False on the archive list, on the upload's
  response and in an advisor preview. Added under **DOC-02**.
- **Opening the DOC-02 list marks nothing as seen** (2026-10-27). From 2026-09-15 it cleared the single
  `document_uploaded` alert. Note under **DOC-02**.
- **DOC-10** stays Won't; a note points to AR-16, the in-app row.
- data-model.md: new §5.3 `ClientDocumentSeen`.

### Versioning — to set on merge

openapi.yaml `info.version` 1.2.0 (minor: an added route and an added response field).

## Unreleased — a notification Salesforce did not answer starts the cooldown, 2026-12-01

**DOC-06** said "A failed notification does not start the cooldown". For a timeout that could email
the team twice: Salesforce may already have sent the email, and releasing the cooldown let the next
upload send it again (code review on the middleware change, 2026-12-01). Failures are now split:

- **Refused** (Salesforce answered `500 EMAIL_FAILED`, `400`, `403`): nothing was sent, so the
  cooldown is not started, as before.
- **Not answered** (timeout, dropped connection, middleware's own deadline): the cooldown **is**
  started. If the email did not go out, the household goes one cooldown without one, the same
  accepted cost as a lost notification.

`05-contracts/salesforce.md`: the answer table splits the same way. Only matters when the cooldown
setting is on; it is off by default. openapi.yaml unchanged.

**Clarified 2026-12-02** (code review on middleware PR #36): a notification middleware never sent,
because its Salesforce sign-in (the token call) failed, timed out or was refused, does not start the
cooldown. "Did not answer" covers only a request that left middleware.

## Unreleased — the advisory team is told a document arrived, 2026-11-26

**After an upload the vault accepted, middleware asks Salesforce to email the household's Client
Team** (`account-actions` `uploadNotification`, mobile API design 26 November 2026). DOC-06's "so
that I can share it securely with my advisory team" had no step that told the team.

### What changed

- **DOC-06** — the notification and when it is sent (every accepted upload, a new version included);
  the upload's answer never depends on it. Edge cases: no notification for a refused upload or under
  impersonation (AD-03: no Salesforce write); a household with no team is a Warning; a Salesforce
  failure is an Error and is **not retried**, because the request has no idempotency key and a
  retry can email the team twice; several uploads mean several emails unless the per-household cooldown setting
  (off by default) is set.
- **New `05-contracts/salesforce.md`** — the request, Salesforce's answers, what middleware does with
  each, the per-org template, and three questions for Callaway (Integration license and email,
  daily limit, grouping).
- **openapi.yaml — no change.** No new route; `POST /documents` answers `201` with the same body.

### Versioning — to set on merge

Minor, with no contract change. Takes the next number after the `fileName` change below, once that
number is set.

## Unreleased — the upload's file name is sent explicitly, 2026-10-21

**`POST /api/v1/documents` takes an optional text field `fileName`, the name the client confirmed.**
The app's file picker sends the multipart file name percent-encoded, so `example one.pdf` arrived as
`example%20one.pdf` and was stored and listed that way. Decoding it (middleware, 2026-10-20) fixed
that case and broke another: a file really called `literal%20name.pdf` was stored as
`literal name.pdf`. From the name alone nobody can tell an encoding the picker added from a `%` the
user typed — only an explicit field can. Agreed between the mobile and middleware teams in the
review of mobile PR #53.

### What changed

- **DOC-06** — the document is stored and listed under the confirmed name; the rename-but-keep-the-
  extension rule; the fallback for app builds without the field. Three edge cases: extension mismatch
  (`400 invalid_file_name`, nothing stored), blank `fileName` (treated as absent), and a real `%20`
  sent without `fileName` (stored decoded — only the field can carry it).
- **openapi.yaml** `POST /documents` — `fileName` declared on the multipart body; `file` documents the
  decode-once fallback, which the contract never described; the `InvalidRequest` response gains
  `invalid_file_name`. **No new status** — `400` is already declared on the upload.

### What this does not do

The extension rule stops a rename from changing a file's type. It is **not** a type allowlist: an
actual `.exe` uploaded under its own name still reaches the vault, whose allowlist governs
([vault.md](/05-specs/09-documents/05-contracts/vault/) — "MIME allowlist per vault vendor config"). Whether Egnyte
enforces one on the client upload folder is **unconfirmed** and is a question for Callaway. If
OnePoint wants middleware to refuse types itself, that is a separate DOC-06 change.

### Versioning — to set on merge

Minor: an optional field and a new error code on an existing status. **The number is not set here**
because this repository's E09 pack stops at 1.1.0 (OpenAPI 1.1.0), while middleware cites E09
packages 1.3.0–1.5.0 (folders, `archivedCount`, `folderId`; OpenAPI up to 1.4.0) as specified on
2026-10-05/06. Those versions are in no branch of this repository. Reconcile them first; this change
then takes the next minor after them. The `folderId` field middleware already accepts on this
operation is not added here — it belongs to that missing change.

Middleware: built on branch `fix/document-upload-explicit-filename`.

## 1.1.0 — 2026-09-13

**`503` and `400` declared on the document routes, and one `503` deliberately *not* declared.**

These are **amendments, not behaviour changes.** Every status and every nullability below is what
middleware already returns and has returned for some time, verified against the code during the
2026-09-13 completion audit. What was missing was the declaration. Filing them changes no C# and no
client-visible behaviour; it stops the contract describing an API that does not exist.

Each was found by the same mechanism: a Swagger annotation pass on 2026-09-12 filled in the responses
the generated document had never carried, and the field-level comparison against these packs found
where the two disagreed.

### What changed

| # | Change | Where |
|---|---|---|
| 1 | **`503 vault_unavailable` declared** on `GET /documents/{documentId}/download` (DOC-05) and `POST /documents` (DOC-06). Both are reachable: the vault is on the request path, and `DocumentsOutcome.VaultUnavailable` is produced in exactly those two places | new `VaultUnavailable` response component |
| 2 | **`400` declared** on `GET /documents` (`invalid_filter` / `invalid_sort`) and `POST /documents` (non-multipart body, missing `file`, `file_too_large`) | new `InvalidRequest` response component |
| 3 | **No `503` on `GET /documents`**, and the middleware's own declaration of one was removed | `openapi.yaml` unchanged here by design; `DocumentsEndpoints.cs` |

### Change 3 is the one worth reading

`GET /api/v1/documents` advertised a `503` in the generated Swagger that **it cannot send**.
`DocumentsService.ListAsync` makes no vault call and has no `VaultUnavailable` branch; a vault outage
on that path answers `200` with the last-good projection and reports staleness through `dataAsOf`.

The declaration was justified in a code comment reading *"Pinned by HomeEndpointTests (the documents
503 case)"*. **There is no such case.** The only `503` in that file is `/api/v1/legal` answering
`legal_unavailable`, which is E02 / C-24 — and the local variable holding it is called `documents`,
which is almost certainly how the citation came to be written. A false citation inside a comment was
serving as evidence that a behaviour was covered.

So the declaration was removed rather than mirrored into this contract. **DOC-02's
*"Vault unavailable — retryable error; list is not fabricated"* is an unmet acceptance criterion**, not
a satisfied one, and it stays open. Declaring the status here would have closed it on paper while the
branch remained unwritten — the failure mode this amendment exists to correct.

### Versioning

OpenAPI `info.version` **1.0.1 → 1.1.0**. Minor: additive responses on existing operations.

Pack version and bundle `VERSION` unchanged.

## 1.0.1 — 2026-08-09

**Scope — signing removed from V1.** DocuSign and interim signing are out, so **DOC-03** (needs-signature
filter) and **DOC-07** (Action Required deep link into that filter) become Won't. Both reduced to MoSCoW
tags per the Won't rule in [AGENTS.md](/agents/). DOC-07 falls because the context it lands on is
DOC-03 — it has nowhere left to deep-link to. The matching Home action goes with it
([AR-04](/05-specs/10-alerts/02-specify/)), and the signature-alert computation leaves scope on the E10 side.

`documents_docusign` stays in the CFG-04 catalogue, still platform-false. Nothing about the flag changes;
what changes is that no interim path sits behind it any more.

§8 loses the Signatures path — the acceptance bar is now three paths, not four. Removed with it: the
interim Sign copy and the compliance wording acceptance, both of which existed only to make a
placeholder message defensible.

**Behaviour — DOC-02 gains sort and search.** The list can be ordered **most recent first** (default) or
**oldest first**, both on `uploadedAt`; no other sort field this delivery. It can also be **searched by
document name** — case-insensitive, on `name` only, not on type, uploader or content. Search and sort
compose. A search that matches nothing is a distinct empty state from a household with no documents at
all; the two read the same to a client otherwise, and only one of them is worth showing a "clear search"
affordance for.

## 1.0.0 — 2026-07-17

- Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md` (where present). Overview is context and acceptance demo only.
