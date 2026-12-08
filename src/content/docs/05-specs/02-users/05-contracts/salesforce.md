---
title: "E02 Users & Identity — Salesforce Work Package"
---

> Purpose: Domain Salesforce build pack for invite, portal status, profile proposals, and permission sets.  
> Global integration: [salesforce.md](/04-integrations/salesforce/) · [auth0.md](/04-integrations/auth0/)  
> Owner: Callaway · Consumers: Middleware, advisors, admins · Required before: live middleware invite integration  
> Behaviour: [../02-specify.md](/05-specs/02-users/02-specify/) · API: [openapi.yaml](/05-specs/02-users/05-contracts/openapi/) · Overview: [../01-overview.md](/05-specs/02-users/01-overview/)

This file implements the global Salesforce and Auth0 contracts for **Users & Identity**. It does not redefine those globals. Invite flow: SF action → middleware → Auth0 ([auth0.md](/04-integrations/auth0/)). Field API names marked elsewhere as `(TBD)` must be resolved here before Done.

**Salesforce sends every client-facing message** — the invitation and the password reset — from its own
templates ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)).
Middleware provisions the identity and mints the link, and never dispatches mail. The invite, resend and
advisor-reset call-outs are synchronous and return the finished link in the response
([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)), so Salesforce
writes its field and sends within the same action. Callaway therefore builds three fields, four actions, two
templates and one inbound route — §2.1, §3.1–§3.3, §5.1.

---

## 1. Permission sets

| API name | Who | Grants |
|---|---|---|
| `Mobile_Portal_Admin` | Firm admins / ops | All mobile portal actions on any Person Account |
| `Mobile_Invite_Client` | Advisors on Account Team | Invite / resend / cancel / enable / disable / reset / remove on eligible records |

Invite eligibility rule (enforce in LWC/Apex): acting user is Person Account **Owner**, OR parent Account Team Member **and** has `Mobile_Invite_Client`, OR has `Mobile_Portal_Admin`.

---

## 2. Person Account fields

| API name | Type | Read-only for advisors | Values / notes |
|---|---|:---:|---|
| `Mobile_Status__c` | Picklist | Yes* | `not_invited`, `invited`, `active`, `disabled`, `removed` |
| `Mobile_Invite_Status__c` | Picklist | Yes | `not_invited`, `pending`, `syncing`, `sent`, `accepted`, `failed`, `cancelled` |
| `Mobile_Invited_By__c` | Text (255) or Lookup(User) | Yes | Set by MW |
| `Mobile_Invite_Last_Resent__c` | DateTime | Yes | |
| `Mobile_Invite_Last_Resent_By__c` | Text or Lookup(User) | Yes | |
| `Last_Mobile_Login__c` | DateTime | Yes | Interactive login only |
| `Okta_User_Id__c` | Text (128) | Yes | Cleared on remove |
| `Mobile_Terms_Accepted_At__c` | DateTime | Yes | |
| `Mobile_Terms_Accepted_Version__c` | Text (64) | Yes | |
| `Mobile_Privacy_Accepted_At__c` | DateTime | Yes | |
| `Mobile_Privacy_Accepted_Version__c` | Text (64) | Yes | |

\*Status changes only via actions (not manual edit), except `Mobile_Portal_Admin` may not bypass MW — actions always call middleware.

Profile display (read from Person Account / parent — [data-model.md §1.2](/03-data/data-model/)): **Client since** = Person Account `CreatedDate`. Suitability fields per **C-06**; `liquidity_needs` has no confirmed SF API name yet — omit until Callaway field audit.

Feature flags remain on existing household / `Mobile_Feature_Flags__c` pattern ([configuration specify](/05-specs/03-configuration/02-specify/)); include `Profile_Enabled__c`.

### 2.1 Mobile link fields (new — Callaway to create)

Three fields carry what the call-outs return. API names and types are Callaway's to choose; the shapes below
are what the responses contain.

| Purpose | Suggested type | Written from | Notes |
|---|---|---|---|
| Invite link | URL or Text(255) | `POST /api/v1/invites` → `appLink`, `.../resend` → `appLink` | Overwritten on every resend. The template merges this field and nothing else |
| Invite id | Text(64) | `POST /api/v1/invites` → `id` | The `{inviteId}` path segment for resend and cancel. Without it stored, neither action can address the invitation |
| Reset link | URL or Text(255) | `POST /api/v1/portal/reset-password` → `resetLink` | Overwritten on every reset. Also the field a record-triggered Flow would watch if Callaway take that option (§5.1) |

All three must be:

- **Read-only to advisors**, including `Mobile_Portal_Admin`. Nothing an advisor types into these fields can
  work — middleware only honours tokens it minted — so an editable field offers no capability and one failure
  mode: a hand-edited link that silently does nothing.
- **Excluded from field history tracking.**
- **Excluded from reports, list views and exports.**

The reason is the same in each case and worth stating plainly, because the fields do not look like secrets:
**possession of the token permits activation.** Anyone holding an invite link can set that client's password
and sign in as them. Revocation lives in middleware — resend, cancel and remove-access all invalidate the
token ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time))
— but revocation only reaches the copies middleware knows about. Field history and report exports create
copies with different sharing rules and their own retention, and clearing the field does not clear them. What
these exclusions buy is not revocability; it is not making the extra copies in the first place.

The same rule follows the value everywhere else: never write the link to debug logs, never surface it through
a formula field or a list view, and never place it in any message other than the two templates in §3.3.

---

## 3. Actions (LWC / quick actions)

| Label | Call | Guards |
|---|---|---|
| Invite to Mobile App | `POST /api/v1/invites` | Person Account; valid PersonEmail; no open invite; not already active |
| Resend Mobile App Invite | `.../resend` | Status pending/syncing/sent/failed; rate limit UX |
| Cancel invitation | `.../cancel` | Not accepted |
| Enable mobile access | `.../portal/enable` | Status disabled |
| Disable mobile access | `.../portal/disable` | Has mapping |
| Reset mobile password | `.../portal/reset-password` | Status active |
| Remove portal access | `.../portal/remove` | Confirm dialog |

Return MW error bodies to the advisor (validation, rate limit). Never display Auth0 passwords.

Labels above match the component deployed to the Callaway sandbox on 14 Aug, where both actions are the
**same quick action**: it reads **Invite to Mobile App** until an invitation exists and **Resend Mobile App
Invite** afterwards. Two rules follow from that being one control:

- **Each label must call its own route.** The resend limits (60 s, three per rolling 24 h) are enforced in
  middleware under an advisory lock; a send that does not traverse `.../resend` bypasses them.
- **Every invitation originates at `POST /api/v1/invites`.** Salesforce does not provision an identity or mint
  a link. The identity must exist before any link is valid, and the mapping created by that call is what makes
  the client's first `/me` resolve instead of returning an opaque `401`.

The action may also edit client detail and suitability, save without sending, and preview before sending.
Save-without-sending separates minting from dispatch in time, which is why the merged link must be an opaque
token rather than a provider credential
([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).

### 3.1 The four link-bearing actions

Each of these calls middleware, writes fields from the response, and only then sends. All four are
synchronous — the link is in the response body, not in a later call-back
([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)).

| Action | Route it must call | Sends | Writes from the response | Then |
|---|---|---|---|---|
| Invite | `POST /api/v1/invites` | `sfPersonAccountId`, `actorSfUserId`, `personEmail`, `firstName`, `preferredName`, and an **`Idempotency-Key` header** | `id` → invite id · `appLink` → invite link | Send the invitation template |
| Resend | `POST /api/v1/invites/{inviteId}/resend` | `actorSfUserId` | `appLink` → invite link (**overwrite**) | Send the invitation template again |
| Cancel | `POST /api/v1/invites/{inviteId}/cancel` | — | — | Clear the invite link field |
| Reset | `POST /api/v1/portal/reset-password` | `sfPersonAccountId`, `actorSfUserId` | `resetLink` → reset link | Send the reset template |

- **`Idempotency-Key` is required on invite**, not optional. The call-out blocks while middleware provisions
  an identity, so a Salesforce-side timeout followed by a retry is a realistic outcome; without the key it
  creates a second identity. A Person Account Id plus the action timestamp is a sufficient value — stable
  across the retries of one click, different for the next one.
- **Resend must overwrite the field before sending.** Issuing a new token revokes the previous one, so a
  message carrying the old link is already dead when it arrives.
- **Cancel clears the field.** The token is dead in middleware the moment cancel returns, so clearing is
  hygiene rather than enforcement — but a live-looking link sitting in a record invites someone to use it.
- **Never stamp success when the call-out failed** (§5). A record that reads `sent` with no invitation behind
  it is worse than a visible error, because nothing downstream will notice it.

### 3.2 Save and Preview must call nothing

Neither may reach middleware, and neither may mint anything.

- **Save** persists the edited client detail and suitability in Salesforce. That is a CRM write; middleware
  learns about it on the next S-01 pass.
- **Preview** renders the template. If the invite link field is empty, the preview shows it empty — that is
  correct, and it is the advisor's cue that nothing has been sent yet.

### 3.3 Email templates

Two templates on one mechanism: **invitation** and **password reset**. Both are deliberately dumb — they place
a value and nothing else.

- **Merge the link; never assemble it.** Middleware supplies one finished URL
  ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)
  boundary clause). A template that concatenates a host with a token owns half of the C-01 deep-link scheme,
  which means every change to the App Link host or the store fallback becomes a Callaway deploy *and* a Neopix
  deploy — and the two can disagree while each looks correct in isolation.
- **Never wrap the link in click tracking**, and do not let an org-wide tracking or link-rewriting setting do
  it on the template's behalf. A tracking redirect copies the token into a third party's logs, and the token
  is a secret. It may also rewrite the URL into a form the app cannot recognise as an App Link, which drops
  the client into a browser instead of the installed app.
- **Never send while the field is empty.** The action can save without sending, and a call-out can fail, so an
  empty field is a state the record genuinely reaches. A message with a missing or half-rendered link tells
  the client their invitation is broken and costs an advisor call; the send must be gated on the field having
  a value, not on the action having been clicked.
- **Address `PersonEmail`.** That address is the identity-provider username
  ([ADR-007](/01-constitution/constitution/#adr-007--okta-invite-via-middleware)) and the value the
  invite call-out sent as `personEmail`. A message to any other address reaches someone who cannot complete
  the sign-up it invites them to.
- **Never store or forward the link elsewhere** — no copy into an Activity, a Task, a Chatter post, or a
  second notification. §2.1 explains why: the copies are what survive revocation.

Compliance sign-off must cover **both** messages, not the invitation alone (ADR-048 condition 1, still
outstanding with Callaway). Confirmation that a template can carry the C-01 App Link and its store-fallback
interstitial is condition 2, also outstanding.

The reason is sharper than "avoid unnecessary calls": **every call to invite or resend revokes the token
before it.** A Preview that minted would invalidate the link the advisor is about to send, and a Save that
minted would issue a token for a message that may never go out — while consuming one of the
rate-limit budgets — A-01's one create per five minutes, A-02's three resends per 24 hours — that exist to
stop a client being mailed without bound.

---

## 4. Custom object `Mobile_Profile_Proposal__c`

> **Carrier under review.**
> [ADR-051](/01-constitution/constitution/#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue)
> (Proposed, from the 13 Aug security review) would replace this object with a standard **Task routed to a
> Queue**. Build against the object below until that is accepted. A Task must first be able to carry field
> diffs structured enough to write back, a submitter distinct from the integration user, a status including
> `superseded`, approver identity and timestamp, a decision event distinguishable from a change of owner, and
> supersede semantics between two open records — the six requirements in the ADR.

> **Payload shape agreed with Callaway, 2026-08-17 — implemented in middleware 2026-08-30.** Separate from
> the carrier question above and unaffected by how it is resolved — a Task carries the same fields. Neopix
> proposed the two payloads below and Callaway accepted them, so they are the contract, and
> [openapi.yaml](/05-specs/02-users/05-contracts/openapi/) declares the return payload under these names.
>
> **Both directions are now live in middleware, and Callaway can build against them.** Inbound, the endpoint
> binds `status`, `reviewedAt`, `reviewedBy`, `reviewNote` and `proposalId`, stores `reviewedAt` as the
> reviewer sent it, and refuses a `proposalId` or `personAccountId` that disagrees with the proposal.
> Outbound, the create sends `proposalId`, the Person Account, the committed `submittedAt` and the fields
> the client changed, with `Submitted_By_Client__c` carrying the middleware `ClientUser` id as the table
> below defines. Two items remain open, and both are Callaway's to answer:
>
> - **The field API name that carries `proposalId` on the record.** The table below has no column for it,
>   but the round-trip described here requires one. Middleware sends `Middleware_Proposal_Id__c`; confirm
>   the name or rename it.
> - **The superseded `decision` / `reviewedBySfUserId` names are still accepted**, so a call-out already
>   built to them is not broken mid-flight. Build against the agreed names; the old pair is removed when
>   §7's "Neopix MW lead confirms payload shapes" is ticked.
>
> Tracked in [status.md](/04-integrations/status/).
>
> Middleware → Salesforce, when a client submits:
>
> ```json
> {
>   "proposalId":      "9f2c1e44-8b31-4d7a-a1f2-5c9e2b70a3d1",
>   "personAccountId": "001Ab00000XyZaBEAV",
>   "submittedAt":     "2026-08-17T09:14:00Z",
>   "proposedValues":  { "phone": "+1 415 555 0142", "mailingStreet": "1200 Market St" }
> }
> ```
>
> Salesforce → middleware, once the record is worked:
>
> ```json
> {
>   "proposalId":      "9f2c1e44-8b31-4d7a-a1f2-5c9e2b70a3d1",
>   "personAccountId": "001Ab00000XyZaBEAV",
>   "status":          "rejected",
>   "reviewedAt":      "2026-08-17T14:02:00Z",
>   "reviewedBy":      "0055g00000QwErTAAZ",
>   "reviewNote":      "Please confirm the apartment number"
> }
> ```
>
> Notes on three fields, all now settled:
>
> - **`proposalId` round-trips.** It is middleware's own id, generated before the call — the row is committed
>   first. Salesforce holds it on the record and returns it with the decision, which is what matches an
>   outcome to the right request when a client submits more than once, or when the outbound call times out
>   *after* the Salesforce record was already created. Carried in the body as well as the path.
> - **`reviewNote` is optional and shown to the client.** `Review_Note__c` exists on the object below and
>   [C-25](/05-specs/02-users/02-specify/#c-25--see-profile-proposal-decision) displays the outcome, so the wording is
>   client-safe by definition. Without it a rejected client is told only that it was rejected.
> - **`proposedValues` carries only what changed** — not the whole profile. A field absent from it was not
>   edited, which is what lets the reviewer see a diff rather than a re-statement.
>
> **Open, and the reason this is not finished: which fields need review at all.** Callaway's reply on
> 2026-08-17 accepted the payloads and raised the question behind them — OnePoint has not yet said which
> fields a reviewer must confirm and which a client may simply change. Fields in the second group need no
> proposal, no Task and no return payload: middleware calls Salesforce, Salesforce updates, nothing comes
> back. Until that split is drawn, the field list under `proposedValues` is provisional even though its shape
> is not. Owner: OnePoint, via Callaway.
>
> **Delivery is already a direct call, and should stay one.** Salesforce posts the decision to
> [openapi.yaml](/05-specs/02-users/05-contracts/openapi/) `POST /api/v1/profile/proposals/{proposalId}/decision` on completion, with a
> named credential to the middleware base URL (§5). The change-log route would add up to a full sync cycle to
> something a client is actively watching — the app holds a `pending_review` state until the decision lands.

| Field | Type | Notes |
|---|---|---|
| `Person_Account__c` | Master-Detail or Lookup(Account) | Required |
| `Status__c` | Picklist | `pending`, `approved`, `rejected`, `superseded` |
| `Field_Diffs__c` | Long Text (JSON) | |
| `Submitted_At__c` | DateTime | |
| `Submitted_By_Client__c` | Text | Middleware ClientUser id |
| `Reviewed_By__c` | Lookup(User) | |
| `Reviewed_At__c` | DateTime | |
| `Review_Note__c` | Long Text | Optional client-safe note |

LWC: queue list on Person Account + Approve / Reject. On Approve: apply Field_Diffs to Person Account fields mapped in [C-06](/05-specs/02-users/02-specify/#c-06--view-my-personal-information), set Status approved, notify MW webhook/event for alert C-25. On Reject: Status rejected + event. Concurrent CRM change: block approve and refresh diffs.

Sharing: advisor of record / Account Team can review book; `Mobile_Portal_Admin` all.

---

## 5. Middleware call-out

- Named credential to middleware base URL  
- Auth: service bearer (`sfServiceAuth` in OpenAPI)  
- Timeout / retry: surface failure; do not mark SF success if MW fails  

The invite call-out now **blocks** while middleware provisions an identity, so Callaway's per-call-out timeout
matters and is an open question. Apex **Continuation** releases the Salesforce thread and changes nothing on
the middleware side. Whatever the timeout, the retry must carry the same `Idempotency-Key` as the attempt it
is retrying (§3.1).

### 5.1 Inbound — Salesforce sends the client-initiated reset (new)

Every other call in this pack runs Salesforce → middleware. **C-04 runs the other way.** A client who has
forgotten their password cannot authenticate, so the request starts in the app; middleware mints the reset
token and asks Salesforce to send the message, because Salesforce owns dispatch.

```http
POST /services/apexrest/mobile/v1/send-reset
{ "personAccountId": "001V9000004xYzAIAU",
  "resetLink": "https://mobile.onepoint-domain.com/reset/9pQ2mXvR8nL4tWkJ7" }
```

*Amended 2026-11-18:* `resetLink` now carries the token in the fragment,
`https://mobile.onepoint-domain.com/reset/#9pQ2mXvR8nL4tWkJ7` ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).
Salesforce merges it as given; nothing changes on its side.

- **Callaway builds and secures this route**; the authentication scheme is theirs. Middleware holds the
  credential like any other outbound secret.
- `personAccountId` comes from the middleware `ClientUser` row, held since the invitation created it — no
  Salesforce read is required to find it.
- Any `2xx` is success. **The client has already been answered** with the uniform `202` that C-04 always
  returns, so a failure here is invisible to them by design and must surface in middleware's sync-job record
  and in Salesforce's own logs. A retry, if any, is middleware's.
- `resetLink` is subject to §2.1 in full: it is a secret, it is written to the reset link field and merged by
  the template, and it goes nowhere else.

**Alternative Callaway may prefer: a field write plus a record-triggered Flow** — middleware writes the reset
link field and the Flow sends. Equivalent from our side and equally acceptable, with one thing to get right
first: the same field is written by the **A-05** advisor path (§3.1), where the quick action already sends.
If a Flow fires on that write as well, an advisor-triggered reset mails the client twice. Either the Flow must
be entered only from the C-04 write, or the A-05 action must stop sending and let the Flow do it. Which
mechanism Callaway chooses is open; that this be resolved before either is built is not.

### 5.2 Inbound — middleware sets the client's password

The second half of C-01, C-04 and A-05.

**At redemption, middleware first reads the username** that `setPassword` will update, with `lookupByUserId`
(2026-11-13; replaced a SOQL read of `User`):

```http
POST /services/apexrest/mobile/v1/user
{ "operation": "lookupByUserId", "userId": "005V9000001AbCdIAK" }
```

```json
{ "userId": "005V9000001AbCdIAK", "username": "client@example.com", "isActive": true }
```

| Salesforce answers | Meaning | Middleware answers the app |
|---|---|---|
| `200`, `isActive: true` | Active External Identity user | the username, in `LinkRedeemResponse.identityUsername` |
| `200`, `isActive: false` | User exists but is deactivated | `400 link_invalid` |
| `404 NOT_FOUND` | `userId` is not an External Identity user | `400 link_invalid` |
| anything else | | failure, as for any provider outage |

- `userId` is the bare 18-character User id behind the client's stored identity subject, as for `setPassword`.
- Same profile scope as `lookupByEmail`; inactive users are returned, not filtered.
- The username is not logged: it is derived from the client's address and is identifying.

Once the client has chosen a password in the app, middleware sets it on their External Identity user through
Callaway's identity resource:

```http
POST /services/apexrest/mobile/v1/user
{ "operation": "setPassword", "userId": "005V9000001AbCdIAK", "password": "…" }
```

| Salesforce answers | Meaning | Middleware answers the app |
|---|---|---|
| `204` | Set (Apex `System.setPassword`) | `204`; the token is spent |
| `400 INVALID_PASSWORD`, message `UNKNOWN_EXCEPTION: invalid repeated password` | Refused as a password the user has used before | `400 password_reused`; the token stays live |
| `400 INVALID_PASSWORD`, any other or no message | Refused by the org's password policy | `400 password_policy`; the token stays live |
| `404 NOT_FOUND` | `userId` is not an active External Identity user | `400 link_invalid` |
| anything else | | `503 unavailable` |

Observed repeated-password body (2026-10-22, test sandbox):

```json
{ "error": { "message": "UNKNOWN_EXCEPTION: invalid repeated password", "invalidIds": [], "code": "INVALID_PASSWORD" } }
```

- `userId` is the bare 18-character User id behind the client's stored identity subject.
- **The message is read for one purpose only**: to tell a repeated password from any other refusal, on this
  call and only on a `400 INVALID_PASSWORD`. It is matched against the repeated-password reason and then
  dropped. It is never logged, stored or passed to the app — middleware answers with its own code and text.
- **Callaway, to confirm:** that `invalid repeated password` is the stable wording for this refusal (it is
  the platform's `System.setPassword` reason, wrapped by the Apex as `UNKNOWN_EXCEPTION`), or give the refusal
  its own `code` — for example `PASSWORD_REUSED` — which middleware would then prefer over the message. Until
  then a reworded message degrades safely to `password_policy`, never to the wrong advice.
- **Neither side logs the request body.** The password is written to no record, field, history or debug log.

---

## 6. Test data (sandbox)

| Record | Purpose |
|---|---|
| Person A — email valid, never invited | A-01 happy |
| Person B — invite sent | A-02 / A-10 |
| Person C — active mobile | A-04 / A-05 / login |
| Person D — disabled | A-03 |
| Person E — missing phone/address | C-08 |
| User with only Account Team + Mobile_Invite_Client | Permission test |
| User without access | Negative permission |

---

## 7. Done when

- [ ] All fields deployed to sandbox  
- [ ] Invite link, invite id and reset link fields deployed — read-only to advisors, excluded from field history, reports, list views and exports (§2.1)  
- [ ] All actions visible per permission matrix  
- [ ] Invite, resend, cancel and reset each call their own route and write their fields from the response (§3.1)  
- [ ] Invite call-out sends `personEmail` and `firstName` and carries an `Idempotency-Key`; a retried call-out reuses the key  
- [ ] Save and Preview verified to call middleware **not at all** (§3.2)  
- [ ] Invitation and reset templates deployed — link merged as supplied, no click tracking or link rewriting, addressed to `PersonEmail`, send gated on a non-empty field (§3.3)  
- [ ] Compliance sign-off covers **both** messages (ADR-048 condition 1)  
- [ ] A template is confirmed to carry the C-01 App Link and its store-fallback interstitial (ADR-048 condition 2)  
- [ ] `send-reset` route deployed and reachable from middleware — or the record-triggered Flow alternative chosen, with the A-05 double-send resolved (§5.1)  
- [ ] Proposal object + LWC approve/reject works  
- [ ] Named credential reaches MW health or stub  
- [ ] Per-call-out timeout confirmed against the blocking invite call (§5)  
- [ ] Test data loaded  
- [ ] Neopix MW lead confirms payload shapes  

Reviewed: Callaway _____________ Date _____________
