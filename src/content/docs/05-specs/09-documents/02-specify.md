---
title: "E09 Documents — Specification"
---

> Scope: List, search, sort, filter, upload, and download household documents via Egnyte (middleware VaultProvider). Signing removed from V1 (**DOC-03**, **DOC-07**).  
> Source trail: Requirements draft · Workshop 3 (external) · [data-model.md §5](/03-data/data-model/) · [ADR-002](/01-constitution/constitution/#adr-002--salesforce-tier-a-default-source) · [ADR-030](/01-constitution/constitution/#adr-030--document-vault-api-path)
> Spec version: 1.0.0 · Last updated: December 4, 2026 (recorded: `isNew` and `POST …/seen` of October 27–28, unreleased); December 1, 2026 (DOC-06 upload notification and its cooldown after a timeout, unreleased; October 21, DOC-06 `fileName`, unreleased — see [CHANGELOG](/05-specs/09-documents/changelog/))  
> Discovery package: [01-overview.md](/05-specs/09-documents/01-overview/) (constraints, acceptance demo)  
> Delivery rules: [AGENTS.md](/agents/)

Stories carry MoSCoW tags; definitions in [specs README](/05-specs/readme/#moscow). Story bodies follow the index order. Each story is independently deliverable; **Depends on** does not expand acceptance. Client acceptance demo: [01-overview.md §8](/05-specs/09-documents/01-overview/#8-acceptance-demo).

Naming: Tab **Docs**; attribution **Powered by Egnyte**. Flags `documents_enabled`, `documents_upload`; `documents_docusign` remains false this delivery.

Contracts: [OpenAPI](/05-specs/09-documents/05-contracts/openapi/) is the machine-readable API source; this document defines behaviour. Vault port: [vault.md](/05-specs/09-documents/05-contracts/vault/). Global integration: [vault.md](/04-integrations/vault/). ---

## Non-functional requirements

> **Vendor changed to Egnyte, 2026-09-08** — [ADR-062](/01-constitution/constitution/#adr-062--egnyte-is-the-document-vault), which supersedes the vendor clause of ADR-030. The firm's documents were always in Egnyte: Callaway's own Salesforce org carries `Account.Egnyte_CustomFolderPath__c`. The port, the OpenAPI contract and every DOC-* story are unchanged — only the vendor name and the three clauses Egnyte cannot satisfy as written (archive is a folder, the download link is bounded by clicks rather than a date, and `documentType`/`uploadedBy` are derived or null). ADR-062 is **Proposed**: build against it, do not ship under it until it is Accepted.


| ID | Requirement |
|:---|:---|
| NFR-01 | Document list returns within **1.5 seconds** p95 when vault metadata cache is warm. |
| NFR-02 | Download URLs are short-lived; expired URLs are refreshed on retry. |
| NFR-03 | Document binaries are stored in the vault only — not in middleware persistent storage. |
| NFR-04 | Upload and download are scoped to the authenticated client’s household. |

---

## Story index

| ID | Actor | Story | MoSCoW | Cost |
|:---|:---|:---|:---|---:|
| [DOC-01](#doc-01--open-the-docs-tab) | Client | Open the Docs tab | Must | 1 |
| [DOC-02](#doc-02--browse-all-documents) | Client | Browse all documents | Must | 4 |
| [DOC-03](#doc-03--see-documents-needing-signature) | Client | See documents needing signature | Won't | 2 |
| [DOC-04](#doc-04--browse-archived-documents) | Client | Browse archived documents | Must | 1 |
| [DOC-05](#doc-05--download-a-document) | Client | Download a document | Must | 2 |
| [DOC-06](#doc-06--upload-a-document) | Client | Upload a document | Must | 6 |
| [DOC-07](#doc-07--open-document-from-action-required) | Client | Open document from Action Required | Won't | 1 |
| [DOC-08](#doc-08--sign-document-in-app) | Client | Sign document in app | Won't | 16 |
| [DOC-09](#doc-09--use-jiffy-or-digital-intake) | Client | Use Jiffy or digital intake | Won't | 20 |
| [DOC-10](#doc-10--receive-document-push-notifications) | Client | Receive document push notifications | Won't | 2 |

Won't Cost **2** on **DOC-10** is incremental domain wiring on platform push (**C-16**); see [Cost](/05-specs/readme/#cost).

---

## User stories

### DOC-01 — Open the Docs tab

MoSCoW: Must  
As a client with documents enabled  
I want to open the Docs tab  
So that I can access files from my advisory team.

Expected behavior:

- Available when `documents_enabled` is true.
- Unavailable when `documents_enabled` is false — Docs tab hidden, Home Docs shortcut hidden, document Action Required items hidden.

Error and edge cases:

- `documents_enabled` false — 403 on Documents APIs; tab hidden.

Salesforce:

- `Mobile_Feature_Flags__c.Documents_Enabled__c` ([03-configuration CFG-04](/05-specs/03-configuration/02-specify/#cfg-04--publish-the-domain-option-catalog)).

---

### DOC-02 — Browse all documents

MoSCoW: Must  
As a client on Docs  
I want a list of my current documents  
So that I can find statements, tax files, and planning reports.

Expected behavior:

- Returns non-archived documents for the household.
- Each row includes: `id`, `name`, `uploadedAt`, `documentType` (`statement` | `tax` | `contract` | `plan` | `other`), `uploadedBy` (`client` | `advisor` | `system`), `requiresSignature`.
- Sorted by `uploadedAt` descending by default.
- The client can reverse the sort: **most recent first** (default) or **oldest first**. Sort is by `uploadedAt` in both directions; no other sort field this delivery.
- The client can **search by document name**. Match is case-insensitive and on `name` only — not on type, uploader, or content.
- Search and sort compose: searching narrows the list, the chosen sort order still applies.
- Empty list when the household has no non-archived documents; empty result when a search matches nothing (distinct empty-state copy from "no documents at all").
- *Added 2026-10-28:* each row also carries `isNew` — true when this person has not opened the document yet, by the same rule as the `document_uploaded` alert ([AR-16](/05-specs/10-alerts/02-specify/#ar-16--see-a-new-document-in-my-vault)). The app shows it as a **New** label on the row.
- *Note 2026-10-27:* opening this list does not mark anything as seen. From 2026-09-15 to 2026-10-27 it cleared the `document_uploaded` alert ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)); now each document is marked when it is opened (**DOC-05**).

Error and edge cases:

- Vault unavailable — retryable error; list is not fabricated.

Integrations
- Document metadata from Egnyte via middleware ([vault.md](/05-specs/09-documents/05-contracts/vault/)).

---

### DOC-03 — See documents needing signature

MoSCoW: Won't — DocuSign and interim signing removed from V1. The **Needing signature** filter is not built, and the matching Home action is removed with it ([AR-04](/05-specs/10-alerts/02-specify/)).

---

### DOC-04 — Browse archived documents

MoSCoW: Must  
As a client on Docs  
I want archived documents separately  
So that my main list stays focused on current files.

Expected behavior:

- Returns documents where `isArchived` is true.
- Each row includes the same fields as **DOC-02**.
- Archived documents are excluded from **DOC-02**.

Error and edge cases:

- Empty list when no archived documents.

Integrations
- Egnyte metadata ([vault.md](/05-specs/09-documents/05-contracts/vault/)).

---

### DOC-05 — Download a document

MoSCoW: Must  
As a client  
I want to download a document  
So that I can save statements and tax forms locally.

Expected behavior:

- For document `{id}` in the household, returns a short-lived **download URL** and **expiresAt**.
- Binary is served from the vault via the signed URL — not from middleware storage.
- Client is authorized for the document’s household.
- *Added 2026-10-27:* when the client opens a document, the app calls `POST /api/v1/documents/{id}/seen`. That marks the document seen for this person: its `isNew` turns false and its `document_uploaded` alert resolves ([AR-16](/05-specs/10-alerts/02-specify/#ar-16--see-a-new-document-in-my-vault)). Answers `204`, also when it was already seen.

Error and edge cases:

- Unknown id — 404.
- Expired URL — client requests a fresh download URL.
- Vault unavailable — retryable error.
- *Added 2026-10-27:* `seen` for an unknown id, or another household's document — `404`. Under impersonation — `403`; the advisor can open the document, but the client's notice stays.

Integrations
- Egnyte shared link ([vault.md](/05-specs/09-documents/05-contracts/vault/)).

---

### DOC-06 — Upload a document

MoSCoW: Must  
As a client  
I want to upload a file  
So that I can share it securely with my advisory team.

Expected behavior:

- Available when `documents_upload` is true.
- Accepts file upload; stores binary in Egnyte; returns new document metadata matching **DOC-02** row fields.
- New document appears in **DOC-02** after sync.
- Upload unavailable when `documents_upload` is false.
- **The document is stored and listed under the name the client confirmed.** The app sends it as the
  optional text field `fileName`, and middleware uses it exactly as sent — never decoded, so a file
  really called `literal%20name.pdf` keeps that name. The client may rename the file but not change
  its extension. The name is reduced to a single path segment before it reaches the vault, as every
  upload name already is.
- Without `fileName`, the name is the file part's own, percent-decoded once — the behaviour of app
  builds that predate the field, kept until none is supported.
- **The advisory team is told a document arrived.** Once the vault has accepted the file, middleware
  asks Salesforce to email the household's Client Team (`account-actions` `uploadNotification`,
  [salesforce.md](/05-specs/09-documents/05-contracts/salesforce/)). Salesforce chooses the recipients: active members of
  the household's Client Team who have opted in to document upload emails. The email names the
  household and links to its Salesforce record; it does not carry the document or its name.
- One upload is one request to Salesforce. Uploading a file under a name the household already holds
  (a new version in the vault) is an upload like any other and is notified the same way.
- The notification does not change the upload's answer. The client sees the same `201` and the same
  document whether or not the email went out; nothing about the notification reaches the app.

Error and edge cases:

- `documents_upload` false — upload returns 403.
- Vault reject or timeout — retryable error; partial upload is not committed.
- `fileName` with a different extension from the file's (compared ignoring case, including adding or
  removing one) — `400 invalid_file_name`; nothing is stored. Middleware never substitutes a name the
  client did not choose.
- `fileName` blank — treated as absent.
- A file part name that really contains `%20` and is sent without `fileName` is stored decoded. Only
  `fileName` can carry such a name; this is why the field exists.
- Upload refused for any reason above (`403`, `400`, unknown folder, vault reject or timeout) — no
  notification; nothing arrived.
- Upload during admin impersonation (**AD-03**) — the file is stored, no notification. AD-03 allows
  no Salesforce write while impersonating, and the team would be told the client sent something the
  client did not send.
- Household with no Client Team, or no opted-in active member — Salesforce sends nothing and still
  answers success (`emailsSent` 0). Middleware logs a Warning so support can see the household is not
  set up; the upload is unaffected.
- Household with no Salesforce id — no request; Warning logged; the upload is unaffected.
- Salesforce refuses or does not answer (`500 EMAIL_FAILED`, `400`, timeout) — the upload still
  succeeds; middleware logs an Error with Salesforce's error code. **Not retried:** the request
  carries no idempotency key, so a retry after a timeout can email the team twice. A lost
  notification is the accepted cost.
- Several uploads in a row — by default one email per upload to every recipient. A cooldown per
  household is a setting, **off by default**: when set, an upload within that many minutes of the
  household's last notification is stored and answered as usual, and no notification is sent
  (Information log). The value waits on Callaway
  ([salesforce.md §3](/05-specs/09-documents/05-contracts/salesforce/#3-open-with-callaway)).
  - A notification Salesforce **refused** (it answered with an error: `500 EMAIL_FAILED`, `400`,
    `403`) does not start the cooldown, so the next upload notifies. Nothing was sent: Salesforce
    answers an error only when its transaction failed, and an email from a failed transaction is
    not sent.
  - A notification Salesforce **did not answer** (timeout, dropped connection, middleware's own
    deadline) **does** start the cooldown. The email may have gone out, and releasing the cooldown
    would let the next upload email the team a second time. If it did not go out, the household
    goes one cooldown without an email, the same accepted cost as a lost notification.
  - A notification middleware **never sent**, because it could not sign in to Salesforce (the
    token call failed, timed out or was refused), does not start the cooldown: nothing reached
    Salesforce, so the next upload notifies.

Integrations
- Egnyte upload API ([vault.md](/05-specs/09-documents/05-contracts/vault/)).
- Salesforce `account-actions` `uploadNotification` ([salesforce.md](/05-specs/09-documents/05-contracts/salesforce/)).

Salesforce:

- `Mobile_Feature_Flags__c.Documents_Upload__c`.
- `Account.Client_Team__c` (household), `Client_Team_Member__c.Document_Upload_Emails__c` — read by
  Salesforce, not by middleware, to choose the recipients.

---

### DOC-07 — Open document from Action Required

MoSCoW: Won't — the needs-signature context it deep-links into is **DOC-03**, which is Won't. Falls with the same scope change.

---

### DOC-08 — Sign document in app

MoSCoW: Won't

---

### DOC-09 — Use Jiffy or digital intake

MoSCoW: Won't

---

### DOC-10 — Receive document push notifications

MoSCoW: Won't

*Note 2026-09-15:* a new document reaches the client as an in-app bell row instead, **AR-16** ([ADR-065](/01-constitution/constitution/#adr-065--new-articles-and-documents-arrive-on-the-bell-not-by-push)). This story stays Won't: there is no OS push.
