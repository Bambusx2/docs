---
title: "E09 Documents — Package Changelog"
---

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
