---
title: "E09 Documents — Salesforce Work Package"
---

> Global integration: [salesforce.md](/04-integrations/salesforce/)  
> Owner: Callaway · Consumers: Middleware  
> Behaviour: [../02-specify.md](/05-specs/09-documents/02-specify/) (**DOC-06**) · Vault: [vault.md](/05-specs/09-documents/05-contracts/vault/)

Documents live in Egnyte ([vault.md](/05-specs/09-documents/05-contracts/vault/)). Salesforce has two parts in E09: the feature flags
(`Documents_Enabled__c`, `Documents_Upload__c`) and, from 26 November 2026, the email that tells the
advisory team a client uploaded a document. This package covers the second.

---

## 1. Purpose

A client uploads a file in the app (**DOC-06**) and the advisory team does not know until someone
opens the household's folder. Callaway built `account-actions` `uploadNotification` (mobile API
design, 26 November 2026): Salesforce emails the household's Client Team. Middleware calls it after
every upload the vault accepted.

---

## 2. `account-actions` `uploadNotification` (write)

```
POST /services/apexrest/mobile/v1/account-actions
Authorization: Bearer <access_token>

{"householdId":"001Vr00000umqHHIAY","operation":"uploadNotification"}
```

- **Recipients — Salesforce's choice, not middleware's:** every Client Team Member on the
  household's Client Team (`Account.Client_Team__c`) whose `Client_Team_Member__c.Document_Upload_Emails__c`
  is true and whose User is active. Each email is sent to the User record. No activity is saved.
- **Message:** Classic email template `MobileDocumentUploadNotification` (folder `OnePointMobile`).
  It names the household that has a new document and links to the household record. It does not
  name the document; middleware sends no document data.
- **Success is 200:**

  ```
  {"data":{"householdId":"001…","operation":"uploadNotification",
           "emailsSent":2,"recipientUserIds":["005…","005…"]}}
  ```

  A household with no Client Team, or with no opted-in active member, is still **200** with
  `emailsSent` 0 and `recipientUserIds` empty.
- **500 `EMAIL_FAILED`** — the template is missing or the send failed.
- **400 `INVALID_REQUEST`** — missing or invalid `householdId`, an Account that is not a household,
  an unknown `operation`. `operation` is case-sensitive.
- **403 `FORBIDDEN`** — the caller lacks `DO_NOT_USE_BFG_Mobile_API_Access`, as on every endpoint.
- Errors use the shared envelope `{"error":{"code","message","invalidIds":[]}}`.
- **No idempotency key.** Every call that succeeds sends again. This is why middleware does not retry
  (DOC-06).

### What middleware does with the answer

| Salesforce | Middleware | The app |
|---|---|---|
| 200, `emailsSent` ≥ 1 | Information log with the count | `201`, unchanged |
| 200, `emailsSent` 0 | **Warning**: household has no Client Team or no opted-in member | `201`, unchanged |
| 500, 400, 403 | **Error** with the error code; not retried; the cooldown, when set, is not started | `201`, unchanged |
| no answer (timeout, dropped connection) | **Error**; not retried; the cooldown, when set, **is** started, since the email may have gone out | `201`, unchanged |
| — (no session: the token call failed, timed out or was refused) | **Error** (`token`); no request; not retried; the cooldown, when set, is not started | `201`, unchanged |
| — (household has no Salesforce id) | Warning; no request | `201`, unchanged |
| — (admin impersonation, AD-03) | no request | `201`, unchanged |
| — (within the cooldown, when one is set) | no request; Information log | `201`, unchanged |

Middleware logs the error code and the count only — never `recipientUserIds`, never the response
body.

### Per org (Post-Deploy Checklist)

- Deploy Classic email template `MobileDocumentUploadNotification` (folder `OnePointMobile`).
  Without it every call is `500 EMAIL_FAILED` and no team is ever told.
- Households need `Client_Team__c`, and the members who should be told need
  `Document_Upload_Emails__c` checked. Otherwise every call is 200 with nothing sent — the Warning in
  middleware's log is the only sign.

---

## 3. Open with Callaway

1. **Can the integration user send these emails in Production?** It is on the Salesforce
   Integration license. The proposal endpoint was blocked in Production by a permission that license
   does not allow; confirm Apex email from this user is not.
2. **The org's daily email limit.** One upload is one email per recipient. Is there a ceiling
   middleware should know about?
3. **Grouping.** A client who uploads five files sends every recipient five emails. Middleware
   has a cooldown per household for this, off by default (one upload, one request). Which value, if
   any — or should Salesforce group them instead?
4. **The sender.** In the sandbox run of 2026-11-27 both emails went out under the name of the
   running user (`005Vr00000bEHgP`), who was also one of the recipients. If that is the integration
   user, every upload notification in Production reads as sent by that person. Should the send use
   an org-wide address (`setOrgWideEmailAddressId`) instead?

---

## 4. Done when

- [ ] Template deployed in each org. *Sandbox: deployed — the 2026-11-27 run sent without
      `EMAIL_FAILED`. Production: open.*
- [ ] A sandbox upload produces 200 with `emailsSent` ≥ 1, and the email arrives in a team
      member's inbox (a 200 proves the call, not the delivery).
      *2026-11-27, 14:14: an upload through middleware (`feat/upload-notification`, `up.cmd rest`)
      logged `team told (2 emails)`; the Salesforce Email Log shows the same two messages at 14:14:36,
      each `R` then `D` — accepted by the recipients' mail server (`onepointbfg.com`) within a second,
      no retries, TLS. Open: a recipient confirming it reached the inbox, not a quarantine.*
- [ ] Questions in §3 answered.
