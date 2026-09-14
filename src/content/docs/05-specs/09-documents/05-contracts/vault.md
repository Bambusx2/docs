---
title: "E09 Documents — Vault Provider Contract"
---

> Global integration: [vault.md](/04-integrations/vault/)  
> Owner: Solutions architecture / middleware · Consumers: Mobile Docs tab  
> Behaviour: [../02-specify.md](/05-specs/09-documents/02-specify/) · API: [openapi.yaml](/05-specs/09-documents/05-contracts/openapi/) · ADR: [ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path) · Entity: [data-model.md §5](/03-data/data-model/)

Document **metadata, upload, and download** come from **Egnyte** via a replaceable **VaultProvider** port. Feature flags come from Salesforce. Binaries are never stored in middleware long-term. Global contract: [vault.md](/04-integrations/vault/).

---

## 1. Port — `VaultProvider`

> **Vendor changed to Egnyte, 2026-09-08** — [ADR-062](/01-constitution/constitution/#adr-062--egnyte-is-the-document-vault), which supersedes the vendor clause of ADR-030. The firm's documents were always in Egnyte: Callaway's own Salesforce org carries `Account.Egnyte_CustomFolderPath__c`. The port, the OpenAPI contract and every DOC-* story are unchanged — only the vendor name and the three clauses Egnyte cannot satisfy as written (archive is a folder, the download link is bounded by clicks rather than a date, and `documentType`/`uploadedBy` are derived or null). ADR-062 is **Proposed**: build against it, do not ship under it until it is Accepted.


| Method | Input | Output |
|---|---|---|
| `listDocuments(household, filter, sort, q)` | `all` \| `archive`; sort `newest` \| `oldest`; `q` = name search | `Document[]` |
| `getDownloadUrl(document)` | Document id | `downloadUrl`, `expiresAt` |
| `uploadDocument(household, file)` | Multipart file | `Document` |
| `providerId()` | — | `egnyte` (this delivery) |

### Document metadata (maps to API)

| Field | Source |
|---|---|
| `id` | Middleware uuid |
| `vaultDocumentExternalId` | Vault document id |
| `name` | Vault name |
| `documentType` | Vault type → enum |
| `uploadedAt` | Vault uploaded timestamp |
| `uploadedBy` | Vault uploader role |
| `requiresSignature` | Vault / envelope status |
| `isArchived` | Vault archived flag |
| `externalSignUrl` | Vault-provided signing URL — **V2** with DOC-03, not read in V1 |

---

## 2. Filters

| Filter | Rule |
|---|---|
| `all` | `isArchived` = false |
| ~~`needs_signature`~~ | ~~`requiresSignature` = true and signature not completed~~ — **V2** with DOC-03 |
| `archive` | `isArchived` = true |

---

## 3. Download

- Middleware requests short-lived signed URL from vault.
- Default TTL documented with vault vendor; client refreshes on expiry.
- No binary streaming through middleware except as pass-through redirect if vault requires.

---

## 4. Upload

- Multipart POST accepted by middleware → vault upload API.
- Metadata synced to middleware cache after successful vault write.
- Max file size and MIME allowlist per vault vendor config.

---

## 5. Security

- Vault credentials only in middleware.
- Household scoping on every list/download/upload.
- Download URLs are single-household scoped and time-limited.

---

## 6. Done when

- [ ] Port + Egnyte adapter implemented **or** fixture adapter for demo  
- [ ] List filters match **DOC-02**–**DOC-04**  
- [ ] Upload and download paths verified in sandbox  
