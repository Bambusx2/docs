---
title: "E02 Users & Identity — Specification"
---

> Scope: Invite-only client identity — Auth0 authentication, Salesforce provisioning actions, admin impersonation, identity sync, My Profile hub.  
> Source trail: Workshops 3, 4, 8, 11, 12 (external) · [data-model.md §1](/03-data/data-model/) · [ADR-007](/01-constitution/constitution/#adr-007--okta-invite-via-middleware) (Superseded) · [ADR-013](/01-constitution/constitution/#adr-013--roles-and-surfaces) · [ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile) · [ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce) · [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) · [ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous) · [ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite) · [Figma — My Profile](https://www.figma.com/design/peO4G33tKiyu7RebDswKJb/OnePoint-App-UI?node-id=512-8983)
> Spec version: 1.2.1 (Unreleased changes pending) · Last updated: August 27, 2026  
> Discovery package: [01-overview.md](/05-specs/02-users/01-overview/) (constraints, acceptance demo)  
> Delivery rules: [AGENTS.md](/agents/)

Stories carry MoSCoW tags; definitions in [specs README](/05-specs/readme/#moscow). Story bodies follow the index order. Each story is independently deliverable; **Depends on** does not expand acceptance. Client acceptance demo: [01-overview.md §8](/05-specs/02-users/01-overview/#8-acceptance-demo).

Contracts: [OpenAPI](/05-specs/02-users/05-contracts/openapi/) is the machine-readable API source; this document defines behaviour. Salesforce build pack: [salesforce.md](/05-specs/02-users/05-contracts/salesforce/). Global integrations: [auth0.md](/04-integrations/auth0/) · [salesforce.md](/04-integrations/salesforce/). ---

## Non-functional requirements

| ID | Requirement |
|:---|:---|
| NFR-01 | Interactive login (credentials submitted → `/me` ready or wait state) completes within **5 seconds** p95 under normal load, excluding CRM sync wait (**C-19**). |
| NFR-02 | Middleware identity APIs availability target **99.5%** monthly (excluding planned maintenance). |
| NFR-03 | Tokens stored only in platform secure storage (Keychain / Keystore); never in AsyncStorage logs or crash reports. |
| NFR-04 | Logs and metrics **must not** include access tokens, refresh tokens, passwords, or full SSN; email is truncated. |
| NFR-05 | Profile API never returns full SSN or TIN — in any form, truncated or whole. Since [ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface) the field is not held by middleware at all: there is no `ssnLast4` to return, and `POST /profile/proposals` rejects the key on submit. A validator that inspected the digits would mean the value was still being read. |
| NFR-06 | Impersonation audit retained **2 years** unless compliance sets a longer period. |
| NFR-07 | Auth failure responses are opaque (no account enumeration) for login, forgot-password, and disabled/removed users. |

---

## Story index

| ID | Actor | Story | MoSCoW | Cost |
|:---|:---|:---|:---|---:|
| [A-01](#a-01--invite-a-client-to-the-mobile-app) | Advisor | Invite a client to the mobile app | Must | 10 |
| [A-02](#a-02--resend-a-client-invitation) | Advisor | Resend a client invitation | Must | 2 |
| [A-03](#a-03--enable-a-clients-mobile-access) | Advisor | Enable a client's mobile access | Must | 2 |
| [A-04](#a-04--disable-a-clients-mobile-access) | Advisor | Disable a client's mobile access | Must | 2 |
| [A-05](#a-05--reset-a-clients-password) | Advisor | Reset a client's password | Must | 2 |
| [A-06](#a-06--view-invitation-status-in-salesforce) | Advisor | View invitation status in Salesforce | Must | 1 |
| [A-07](#a-07--remove-a-clients-portal-access) | Advisor | Remove a client's portal access | Must | 6 |
| [A-08](#a-08--view-last-mobile-login-in-salesforce) | Advisor | View last mobile login in Salesforce | Must | 1 |
| [A-09](#a-09--review-client-profile-proposals) | Advisor / staff | Review and apply or reject client profile proposals | Must | 6 |
| [C-01](#c-01--accept-my-invitation) | Client | Accept invitation / complete sign-up | Must | 10 |
| [C-02](#c-02--log-in-to-the-app) | Client | Log in (Auth0 OIDC) | Must | 6 |
| [C-03](#c-03--log-out) | Client | Log out | Must | 1 |
| [C-04](#c-04--reset-my-password) | Client | Forgot-password reset | Must | 1 |
| [C-05](#c-05--open-my-profile) | Client | Open My Profile hub | Must | 1 |
| [C-06](#c-06--view-my-personal-information) | Client | View personal information | Must | 2 |
| [C-07](#c-07--propose-profile-field-updates) | Client | Propose profile field updates | Must | 4 |
| [C-11](#c-11--view-terms-of-use) | Client | View Terms of Use | Must | 1 |
| [C-12](#c-12--view-privacy-policy) | Client | View Privacy Policy | Must | 1 |
| [C-18](#c-18--resume-an-existing-session) | Client | Resume an existing session | Must | 2 |
| [C-19](#c-19--wait-while-account-provisioning-completes) | Client | Wait while account provisioning completes | Must | 2 |
| [C-24](#c-24--accept-terms-of-use-and-privacy-policy) | Client | Accept current legal terms | Must | 2 |
| [C-25](#c-25--see-profile-proposal-decision) | Client | See profile proposal decision | Must | 2 |
| [C-26](#c-26--use-concurrent-devices-and-revoke-sessions) | Client / platform | Use concurrent devices and revoke sessions | Must | 6 |
| [AD-01](#ad-01--access-the-admin-identity-account) | Admin | Access admin identity account | Must | 1 |
| [AD-03](#ad-03--impersonate-a-client) | Admin | Impersonate a client | Must | 8 |
| [AD-04](#ad-04--end-impersonation) | Admin | End impersonation | Must | 1 |
| [S-01](#s-01--keep-identity-in-sync-with-salesforce) | Platform | Keep identity in sync with Salesforce | Must | 14 |
| [A-10](#a-10--cancel-a-pending-invitation) | Advisor | Cancel a pending invitation | Should | 2 |
| [C-08](#c-08--complete-missing-required-profile-fields) | Client | Complete missing required profile fields | Should | 2 |
| [C-09](#c-09--change-my-password-while-logged-in) | Client | Change password while logged in | Should | 2 |
| [C-20](#c-20--re-authenticate-after-email-change) | Client | Re-authenticate after email change | Should | 2 |
| [AD-02](#ad-02--list-enabled-client-users) | Admin | List enabled client users | Should | 1 |
| [AD-05](#ad-05--review-impersonation-audit-history) | Admin | Review impersonation audit history | Should | 1 |
| [SP-01](#sp-01--monitor-failed-user-syncs) | Support | Monitor failed user syncs | Should | 2 |
| [SP-03](#sp-03--monitor-invite-funnel) | Support / operations | Monitor invite funnel | Should | 3 |
| [C-13](#c-13--see-app-version) | Client | See app version | Could | 1 |
| [SP-02](#sp-02--monitor-in-progress-syncs) | Support | Monitor in-progress syncs | Could | 1 |
| [C-10](#c-10--set-push-notification-preference) | Client | Set push notification preference | Won't | 2 |
| [C-14](#c-14--request-deletion-of-my-app-account) | Client | Request deletion of app account | Won't | 8 |
| [C-15](#c-15--change-my-profile-photo) | Client | Change profile photo | Won't | 4 |
| [C-16](#c-16--receive-os-push-notifications) | Client | Receive OS push notifications | Won't | 12 |
| [C-17](#c-17--refer-a-friend) | Client | Refer a friend | Won't | 3 |
| [C-21](#c-21--complete-mfa-challenge) | Client | Complete MFA challenge | Won't | 8 |
| [C-22](#c-22--switch-active-household) | Client | Switch active household | Won't | 6 |
| [C-23](#c-23--unlock-with-biometrics) | Client | Unlock with biometrics | Won't | 4 |

---

## User stories

### A-01 — Invite a client to the mobile app

MoSCoW: Must  
As an advisor in Salesforce  
I want to invite a person to the client portal from their Person Account  
So that they can create an Auth0 account and access the app.

Expected behavior:

- The advisor runs **Invite to client portal** on a Person Account (`IsPersonAccount = true`).
- The action is available only to a Salesforce User who is the Person Account **Owner**, an Account Team Member on the parent Account with custom permission `Mobile_Invite_Client`, or assigned the `Mobile_Portal_Admin` permission set.
- **The call is synchronous.** `POST /api/v1/invites` completes provisioning and answers `200` with the invite id, the identity subject, and the finished App Link ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)). Salesforce needs the link in order to send anything, and a `202` carries none.
- **The person arrives in the request** — `sfPersonAccountId`, `actorSfUserId`, `personEmail`, `firstName`, and `preferredName` when one is set. `personEmail` becomes the Auth0 username, so a wrong value produces an account nobody can sign into; `firstName` is the display name and the single avatar initial ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)); `actorSfUserId` is recorded for audit and never checked. Salesforce stays system of record for these values and **S-01** re-reads them on every pass, so drift self-corrects within the sync window.
- **`Idempotency-Key` is required** on create ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)). A blocking call-out that times out on Callaway's side and is retried must not produce a second identity, and under a synchronous shape a timeout is a realistic outcome rather than a theoretical one.
- Middleware commits the `ClientInvite` and mints the token, provisions the Auth0 user with `personEmail` as username, then commits the `ClientUser` and an **empty client account wrapper**. The invite row commits before the Auth0 call, so a provider timeout leaves a record to reconcile rather than nothing.
- **The invite is idempotent against a previewed household** ([ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite)). An advisor may have previewed the household first, in which case the `ClientUser` and the projected graph already exist. The invite creates only what is missing — identity, invite row, token — and never a second client record. Readiness is stamped by the projection that follows the invite, never inherited from a preview pass.
- **Middleware does not read the CRM identity tree during the invite.** Creating an identity needs an email address and a first name; the household is projected afterwards by **S-01** ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)). The empty wrapper is not incidental — the projection returns immediately when it is absent, so without it the graph could never be filled later. The invite path therefore no longer depends on our Salesforce read credentials.
- **Middleware originates every invitation.** The Salesforce action calls `POST /api/v1/invites`; it does not provision an identity or mint a link of its own. The identity must exist before any link can be valid, and the `ClientUser` mapping created here is what makes the client's first `/me` resolve rather than return an opaque `401`.
- **Salesforce sends the message; middleware never dispatches mail** ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)). Middleware hands over one ready-to-merge URL and the template does nothing but place it — Salesforce must not assemble a link from a host and a token of its own. Neither side does the other's half.
- The invitation carries the **C-01** entry link `https://{mobile-host}/invite/{token}`. `{token}` is an opaque middleware token, held hashed and exchanged for a freshly minted provider set-password link at click time ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). The plaintext is returned once, in this response, and is not reproducible afterwards. *Amended 2026-11-18:* the token travels in the URL fragment, `https://{mobile-host}/invite/#{token}`, so it never reaches the link host or its logs ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).
- Invitations do not expire. There is no public self-sign-up path.
- Each spouse or other Person Account is invited independently; each has one Auth0 user and one `ClientUser` mapping.
- Middleware `ClientInvite.status` moves `pending` → `sent` inside the one call, or to `failed` if provisioning fails. **`syncing` is not produced on this path** — the message only goes out once the invite is `sent`, so nobody ever observes it. It stays in the enum and the Salesforce picklist for existing records ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)).
- Salesforce invite status is updated (**A-06**).

Error and edge cases:

- Blank or invalid `personEmail` — `400 invalid_email`; no Auth0 user is created.
- Non-person Account — action is unavailable.
- Open invite already exists (status `pending`, `sent`, or `failed`) — `409 open_invite_exists`. This is **not** a retry signal; it is the instruction to use **Resend invitation** (**A-02**).
- Client already accepted or mobile status is `active` — action is unavailable; message indicates the client already has access.
- More than one successful invite create for the same Person Account within five minutes — `429 rate_limited` until the window ends. Failed validation does not consume the limit.
- **A refusal means nothing happened.** `400`, `409` and `429` leave no identity, no token and no invite record to reconcile, and nothing is sent ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)).
- A retry carrying the same `Idempotency-Key` returns the original result — the same invitation, against the same identity — rather than provisioning a second identity. It carries a **freshly minted link**, and the previous token is revoked as it is replaced.
  - *Amended 2026-09-11.* This read "including the original link". That is not reproducible and deliberately so: [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) hashes the token at rest, so after the first response the plaintext exists nowhere in middleware. Satisfying the sentence as written would mean storing invitation plaintext for the length of an idempotency window — possession of the link permits activation, so that is a stored credential, and it is exactly what ADR-052 refused. The requirement behind the sentence is *"a retry must not produce a second identity"* ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)), and that is met: the same invite row is completed again against the same Auth0 user. Re-minting is safe because a retry means Callaway never received the first response, and they send no message until they do — so the token being replaced was never delivered to anyone. Behaviour is unchanged; the sentence now describes it.
- Middleware or Auth0 provisioning fails — `ClientInvite.status` = `failed` with an error message for support (**SP-01**); Salesforce reflects `failed`; the advisor retries after the fault is cleared.

Salesforce:

- Surface: Person Account quick action, deployed in the Callaway sandbox on 14 Aug as **Invite to Mobile App** (advisors for their book of business). It relabels to **Resend Mobile App Invite** once an invitation exists, which is the **A-02** path and must route accordingly.
- The action may edit client detail and suitability before sending, save without sending, preview the message, and send without previewing. **Save-without-sending separates minting from dispatch in time**, which is why the link cannot be a credential with an expiry ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).
- SF → MW: `sfPersonAccountId`, `actorSfUserId`, `personEmail`, `firstName`, `preferredName`, and the `Idempotency-Key` header. The identity tree is **not** sent and **not** read at invite time ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)).
- MW → SF: on the `200` — the invite id, `Okta_User_Id__c`, and the finished App Link for the template to merge; plus `Mobile_Invite_Status__c` and `Mobile_Status__c` = `invited`.
- Salesforce writes its own fields from that response and sends the invitation from its own template ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)). It merges the URL it was given and never assembles one.
- No password and no provider credential is written to Salesforce. The invite token names an invitation and contains no provider material — but possession of it permits activation, so it is handled as a secret: the field carrying it is excluded from field history and reports, and the token is never logged ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).

---

### A-02 — Resend a client invitation

MoSCoW: Must  
As an advisor  
I want to resend an invitation email  
So that a client who did not receive or complete the first invitation can still join.

Depends on: A-01; invite not accepted.

Expected behavior:

- The advisor runs **Resend invitation** when invite status is `pending`, `sent`, or `failed`. In the Callaway sandbox this is the same quick action as **A-01**, relabelled **Resend Mobile App Invite** once an invitation exists.
- **The resend must call `POST /api/v1/invites/{inviteId}/resend`.** The 60-second gap and the three-per-rolling-24-hour cap below are enforced in middleware under an advisory lock; a Salesforce-side send that does not traverse this route bypasses both. The limits are not cosmetic — without them cancel-then-reinvite can mail a client without bound.
- The call answers `200` with a **new** `appLink` ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)). Salesforce overwrites its link field and sends again from the same template ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)); middleware dispatches nothing.
- **The previous token is revoked at the moment the new one is issued**, so only the newest message can activate the account ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). A client holding two invitation emails can complete sign-up from the most recent one only.
- The Auth0 identity, the `ClientUser` and the invite row are **reused, never recreated** — a resend rotates the token and nothing else. Middleware syncs the current `PersonEmail` from Salesforce to Auth0 first, so a corrected address takes effect on the resent message.

Error and edge cases:

- Status `accepted` or `cancelled` — resend is unavailable.
- After cancel (**A-10**), the advisor must run a new invite (**A-01**).
- Blank or invalid `PersonEmail` — action is blocked until the email is corrected in Salesforce.
- Token rotation or the Auth0 email sync fails — no new link is returned, the previous token stays valid, invite status = `failed`, Salesforce reflects `failed`, and the advisor retries. A resend that returns nothing must not revoke what the client already holds.
- A resend attempted within 60 seconds of the prior successful resend, or after three successful resends in the rolling prior 24 hours, is blocked. Failed sends consume neither limit.

Salesforce:

- Surface: Person Account action **Resend invitation** (enabled only for re-sendable statuses).
- SF → MW: `actorSfUserId`; current `PersonEmail`.
- MW → SF: the new App Link on the `200`, which **overwrites** the field rather than adding to it — a stale link in that field is a link the revocation above has already killed; plus `Mobile_Invite_Status__c`.
- `Mobile_Invite_Last_Resent__c` is stamped on **confirmed dispatch**. Salesforce sends the message ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)), so Salesforce is the only side that can confirm it; stamping when a send is merely queued reports a resend the client never received.

---

### A-03 — Enable a client's mobile access

MoSCoW: Must  
As an advisor  
I want to re-enable a previously disabled client  
So that they can log in again without a new invitation.

Depends on: A-04 (mobile status `disabled`).

Expected behavior:

- The advisor runs **Enable mobile access** on a Person Account with `Mobile_Status__c` = `disabled`.
- Middleware sets client status to `active` and re-enables the Auth0 user.
- The client authenticates with existing credentials. No new invite and no full CRM re-provision are performed.

Error and edge cases:

- No Auth0 mapping / never invited — enable is blocked; the advisor must invite (**A-01**).
- Portal access removed (**A-07**) — enable is unavailable; a new invite is required.
- Auth0 re-enable fails — middleware and Salesforce remain `disabled`; the advisor sees a failure; login remains denied.

Salesforce:

- Surface: Person Account action **Enable mobile access**.
- MW → SF: `Mobile_Status__c` = `active`.

---

### A-04 — Disable a client's mobile access

MoSCoW: Must  
As an advisor  
I want to disable a client's mobile login  
So that they cannot access the app without removing their portal record.

Expected behavior:

- The advisor runs **Disable mobile access**.
- Middleware marks the client `disabled` and disables the Auth0 user so authentication fails.
- Middleware revokes all refresh tokens across the client's devices (**C-26**).
- The Person Account, `Okta_User_Id__c`, and middleware CRM cache are retained.

Error and edge cases:

- Already `disabled` — action completes as success with no change.
- No mobile mapping — action is unavailable.
- Active sessions — token refresh and subsequent authenticated calls fail with the same generic authentication error used for unknown users. Local tokens are cleared on failed refresh (**C-18**).
- Auth0 disable fails — the Salesforce action reports failure; `Mobile_Status__c` is not updated to `disabled`.

Salesforce:

- Surface: Person Account action **Disable mobile access**.
- MW → SF: `Mobile_Status__c` = `disabled`.
- `Okta_User_Id__c` is retained.

---

### A-05 — Reset a client's password

MoSCoW: Must  
As an advisor  
I want to trigger a password reset for a client  
So that they can regain access without contacting support.

Expected behavior:

- The advisor runs **Reset mobile password** for an enabled client who has an Auth0 account (`Mobile_Status__c` = `active`).
- `POST /api/v1/portal/reset-password` answers `200` with a **`resetLink`** ([ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)). Salesforce initiated the call, so the link rides the response exactly as the invitation link does.
- The link is the same opaque middleware token as the invitation, minted with purpose `reset` ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). One mechanism serves both: a second one would duplicate the revocation rules, the rate limits and the redemption route, and the two would drift.
- **Salesforce sends the reset message, from a second template** ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)). This mail was previously carved out as provider-delivered; that carve-out is withdrawn, so no client-facing message originates in middleware and neither side maintains half a send path.
- Redemption and completion are **C-01**'s routes unchanged — the client opens the link, middleware validates the token, the client chooses a new password in the app, and middleware sets it. The token is spent when the password is successfully set.
- On successful reset initiation, middleware revokes all refresh tokens for the client's devices as defined in **C-26**; a successful password set through the link revokes again.

Error and edge cases:

- Client is `disabled`, removed, or never provisioned — action is blocked with guidance to enable or invite first.
- Blank `PersonEmail` — action is blocked until the email is set in Salesforce.
- Minting fails — no `resetLink` is returned and the advisor sees a failure; Salesforce has nothing to merge and must not send while the field is empty.
- More than three successful resets for the same Person Account within the rolling prior 24 hours are blocked. Failed attempts do not consume the limit.

Salesforce:

- Surface: Person Account action **Reset mobile password**.
- SF → MW: `sfPersonAccountId`, `actorSfUserId`.
- MW → SF: the `resetLink` on the `200`, for the reset template to merge. Salesforce addresses the message to `PersonEmail` and never assembles the URL.
- No password data is written to Salesforce. The reset link is a secret on the same terms as the invite link — excluded from field history and reports, never logged ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).

---

### A-06 — View invitation status in Salesforce

MoSCoW: Must  
As an advisor viewing a Person Account  
I want to see the mobile invite state  
So that I know whether the client has been invited or has accepted.

Depends on: A-01.

Expected behavior:

- The Person Account displays read-only `Mobile_Invite_Status__c` with values: `not_invited`, `pending`, `syncing`, `sent`, `accepted`, `failed`, `cancelled`.
- When available, it also displays read-only `Mobile_Invited_By__c` (Salesforce User name and Id) and `Mobile_Invite_Last_Resent_By__c`.
- Status is updated by invite lifecycle write-backs (**A-01**, **A-02**, **A-10**, **C-01**).

Error and edge cases:

- Never invited — value is `not_invited`.
- Write-back lag or failure — support investigates via **SP-01**; advisors do not edit the field.
- Advisors cannot manually set invite status.

Salesforce:

- Surface: read-only `Mobile_Invite_Status__c`, `Mobile_Invited_By__c`, and `Mobile_Invite_Last_Resent_By__c` on Person Account.
- MW → SF: invite lifecycle status plus `ClientInvite.invited_by` and the last-resend actor.

---

### A-07 — Remove a client's portal access

MoSCoW: Must  
As an advisor  
I want to delete a client's mobile user  
So that they no longer have app access when the relationship ends.

Expected behavior:

- The advisor runs **Remove portal access** and confirms the action.
- Middleware deletes the Auth0 user and removes the `ClientUser` mapping.
- Middleware revokes all refresh tokens across the client's devices before deleting the identity mapping (**C-26**).
- Subsequent login attempts fail with the same generic authentication error used for unknown users.
- The Person Account and its CRM data remain unchanged except for mobile control fields listed below.

Error and edge cases:

- Already removed — action completes as success with no change.
- Partial failure (Auth0 deleted but middleware mapping remains, or the reverse) — login must fail; the inconsistency is visible to support (**SP-01**).
- Pending invite never accepted — removal also cancels the invite so the invitation link cannot complete sign-up.

Salesforce:

- Surface: Person Account action **Remove portal access** with confirmation.
- MW → SF: `Mobile_Status__c` = `removed`; `Mobile_Invite_Status__c` = `cancelled` when an open invite existed; `Okta_User_Id__c` cleared.

---

### A-08 — View last mobile login in Salesforce

MoSCoW: Must  
As an advisor viewing a Person Account  
I want to see the client’s last mobile login  
So that I can gauge app engagement.

Depends on: C-02 write-back.

Expected behavior:

- Read-only `Last_Mobile_Login__c` on the Person Account shows the timestamp of the latest successful interactive client login (**C-02**).
- Admin impersonation sessions (**AD-03**) do not update this field.
- Session resume (**C-18**) does not update this field.

Error and edge cases:

- Never logged in — field is blank.
- Write-back failed — field is stale; the client can still use the app; support investigates via **SP-01**.
- Advisors cannot edit the field.

Salesforce:

- Surface: read-only `Last_Mobile_Login__c` on Person Account.
- **MW → SF** on successful interactive client login only.

---

### A-09 — Review client profile proposals

MoSCoW: Must  
As an advisor or staff reviewer in Salesforce  
I want to approve or reject client-proposed profile changes  
So that CRM remains accurate without granting clients direct field write access.

Depends on: C-07 or C-08.

Expected behavior:

- Salesforce presents pending proposals with Person Account, field diffs, `submitted_at`, and submitter. The carrier is `Mobile_Profile_Proposal__c` — **build against it.** [ADR-051](/01-constitution/constitution/#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue) (Proposed) would replace it with a standard **Task in a Queue**, and lists six things a Task must be able to answer first; supersede semantics and a `superseded` status are the two the primitive does not carry natively. The review behaviour below is identical under either carrier.
- **Approve** writes proposed values to the Person Account. Identity-relevant fields (notably `PersonEmail` and name) then sync through **S-01** (SF → MW → Auth0). An email change invalidates client sessions (**C-20**).
- **Reject** leaves the Person Account unchanged, marks the proposal rejected, and clears the client’s pending state on the next Profile refresh.
- Approver identity and decision timestamp are recorded for audit.
- On approval or rejection, middleware emits a decision event that creates or updates the client alert `profile_proposal_decided` for **C-25**.

Error and edge cases:

- Proposed values fail validation (for example invalid email) — approve is blocked with a validation message.
- Person Account values changed since the proposal was created — approve is blocked; the reviewer is shown refreshed current CRM values and must act on an updated proposal or dismiss.
- A newer pending proposal supersedes an older one — the older proposal cannot be approved.
- Post-approve sync to middleware or Auth0 fails — Person Account retains approved values; **S-01** / **SP-01** surface the failure until repaired.

Salesforce:

- Surface: `Mobile_Profile_Proposal__c` queue (LWC) on or linked from Person Account — list, diff, **Approve**, **Reject**. Under [ADR-051](/01-constitution/constitution/#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue) this becomes the standard Task list for the queue and the LWC is not built.
- App → MW → SF: proposal records (pending diffs). Clients do not write Person Account fields directly.
- On approve: Person Account fields updated in Salesforce; then **SF → MW** (and Auth0 when email or name changes) via **S-01**.
- On reject: proposal status only; Person Account unchanged.

---

### C-01 — Accept my invitation

MoSCoW: Must  
As an invited client  
I want to complete sign-up from the invitation email  
So that I can use the OnePoint mobile app.

Depends on: A-01.

Expected behavior:

- The invitation email opens the HTTPS App Link / Universal Link `https://{mobile-host}/invite/{token}`. It opens the app when installed; otherwise, an interstitial presents App Store and Play Store buttons and then returns the client to Auth0 activation. *Amended 2026-11-18:* the link is `https://{mobile-host}/invite/#{token}` (reset: `/reset/#{token}`); the app reads the token from the fragment and refuses the path form ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).
- **`{token}` is an opaque, single-use, non-expiring token issued and stored by middleware** ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)). It is not an identity-provider credential and bears no relationship to one. Middleware checks it **when the client clicks**, which is what allows the invitation itself never to expire and lets an advisor save today and send next week.
- Activation is two calls. `POST /api/v1/links/redeem` validates the token and answers with the client's identity username and the seconds the redemption window lasts; the app then asks the client for a password and posts it with the token to `POST /api/v1/links/complete`, which sets it on the client's identity. The routes are named for links rather than invites because they serve password reset (**A-05**, **C-04**) on the same token mechanism.
- **The password transits middleware for that one request and nowhere else.** It is never stored, never logged, and never echoed in an error — nor is the identity provider's wording for refusing it (NFR-04). Password policy is the identity provider's. Completion is accepted only for a token redeemed within the last 15 minutes, so it cannot skip the redemption checks.
- Both routes are **unauthenticated by necessity** — the client has no session yet — so they carry the protections of any credential-redemption route: constant-time lookup and rate limiting per token and per source.
- **Opening the link does not spend the token.** Corporate mail scanners fetch URLs before a person sees them, and a token spent by a scanner kills the invitation in transit — the client is told their invitation is invalid before they have touched it.
- **The token is spent when the password is successfully set**, not at redemption. Redemption is **idempotent within a 15-minute window**, so a client who loses signal, closes the app, or goes back to the mail can resume without asking an advisor for a new invitation.
- Unknown, spent, cancelled and removed tokens produce **one failure shape**. The route must not reveal whether an invitation exists (NFR-07).
- The token is also revoked by resend (**A-02**), cancel (**A-10**) and remove access (**A-07**) — whichever comes first. It carries **no expiry**, which is what makes *invitations do not expire* true rather than aspirational.
- Auth0 redirect URIs include the app scheme and HTTPS callback, both allowlisted in the Auth0 app configuration. The email must match the invited `PersonEmail`.
- First successful authentication sets invite status to `accepted` and sets `Mobile_Status__c` = `active`.
- If household data is not yet ready, the app shows the provisioning wait state (**C-19**).
- First successful authentication also asks for an immediate pull of the household's portfolio, planning and team data (**C-19**).
- Before Home, the client accepts the current Terms of Use and Privacy Policy (**C-24**).
- Biometrics and PIN are out of scope ([ADR-031](/01-constitution/constitution/#adr-031--biometric-unlock)).

Error and edge cases:

- A malformed, unknown, spent, cancelled, or removed token cannot complete sign-up; show “This invitation is no longer valid.” — the same message and the same response for every one of them (NFR-07). Invitations do not expire, and that clause is enforceable because the token is middleware's own record: cancelling it (**A-10**) or removing access (**A-07**) invalidates it without depending on the identity provider having deleted anything.
- **The identity provider refuses the password as one this client has used before** — `400 password_reused`; show “You’ve used this password before. Choose a different password.” Recognised only from the provider's documented repeated-password reason ([salesforce.md §5.2](/05-specs/02-users/05-contracts/salesforce/#52-inbound--middleware-sets-the-clients-password)).
- **The identity provider refuses the password for any other reason**, or gives a reason middleware does not recognise — `400 password_policy`; show “Your password does not meet the account requirements.” An unrecognised reason is never guessed to be a repeat.
- After either refusal the token is **not** spent: both password fields are cleared and the client tries again from the same link while the redemption window lasts. Neither answer repeats the provider's own text.
- The identity provider cannot be reached, or answers with anything other than success or a refusal — `503 unavailable`. If the password may already have been set, the token stays spent and the client asks for a new link (**C-04**); a known non-delivery leaves it live.
- Email or username mismatch — sign-up cannot complete.
- Household data not yet projected after authentication — show **C-19**, not Home with empty data.
- Invite status `failed` — show contact-advisor guidance; do not present an empty portfolio as success.

Salesforce:

- MW → SF: `Mobile_Invite_Status__c` = `accepted`; `Mobile_Status__c` = `active`.

---

### C-02 — Log in to the app

MoSCoW: Must  
As a client with an active account  
I want to log in with email and password  
So that I can access my household data.

Expected behavior:

- The app authenticates with Auth0 OIDC (authorization code + PKCE).
- On success, the app receives tokens (refresh token lifetime 1 year) and `/me` scoped to the correct `ClientUser` → parent `ClientAccount` → households.
- Middleware updates `ClientUser.last_login_at` and writes `Last_Mobile_Login__c` (**A-08**).

Error and edge cases:

- Wrong password, unknown user, `disabled` (**A-04**), or `removed` (**A-07**) — the same generic authentication error is returned (no account enumeration).
- Auth0 or network failure — retryable error; no partial session is established.
- Authentication succeeds but `/me` is not ready — **C-19**.
- `PersonEmail` changed in Salesforce — previous email cannot authenticate; the new email can (**C-20**, **S-01**).

Salesforce:

- MW → SF: `Last_Mobile_Login__c` on successful interactive client login.
- Passwords, tokens, and device secrets are never written to Salesforce.
- Profile fields are read from prior **SF → MW** sync (**S-01** / invite), not written by login.

---

### C-03 — Log out

MoSCoW: Must  
As a logged-in client  
I want to log out  
So that my session ends on this device.

Expected behavior:

- **Log out** on My Profile clears local session storage and requests refresh-token revocation for this device only; it does not sign out concurrent devices (**C-26**).
- The next protected API call requires a full login (**C-02**).

Error and edge cases:

- Revocation request fails (network) — local session is still cleared; server-side token remains until natural expiry.
- Already logged out — the login screen is shown.

Salesforce:

- No Salesforce write. `Last_Mobile_Login__c` is unchanged.

---

### C-04 — Reset my password

MoSCoW: Must  
As a client who forgot my password  
I want to reset it from the login screen  
So that I can regain access without my advisor.

Expected behavior:

- The login screen offers **Forgot password?**. The app calls `POST /api/v1/auth/request-reset` with the address the client typed. The route is **unauthenticated by necessity** — being unable to authenticate is the definition of a forgotten password.
- **Middleware always answers `202`, whoever asked** (NFR-07). It normalises the address, looks up the `ClientUser`, and for an unknown address or a `disabled` / `removed` client does nothing further.
- For a known active client middleware mints a **reset token** — the same opaque mechanism as the invitation, distinguished by purpose ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)) — and **calls Salesforce to dispatch the message** from the reset template ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)). This is the one inbound route Callaway builds; middleware never sends mail.
- The Person Account id on that call is the one held on `ClientUser` since **A-01** created the row, so no Salesforce read is needed to find it.
- **The Salesforce call runs off the response path.** A response that is slower when the account exists is an enumeration oracle exactly as much as a different status code would be.
- Redemption and completion are **C-01**'s routes unchanged — the link opens, middleware validates the token, the client chooses a new password in the app, and middleware sets it. The token is spent when the password is successfully set, and the same two refusals apply: `password_reused` for a password used before, `password_policy` for any other.
- On a reset, **every refresh token is revoked** (**C-26**) at redemption and again immediately before the new password is set. This closes a gap that existed while the flow ran entirely at the identity provider: a client-initiated reset never reached middleware, so nothing could revoke their other sessions.
- **A client who was invited but never activated may use this flow, and the reset link sets their first password.** They already have an Auth0 identity and a `ClientUser` row from **A-01**; sending them back to an advisor for a resend when they can demonstrate control of the mailbox costs a support call and buys nothing.

Error and edge cases:

- Disabled, removed, or unknown email — `202` with nothing sent, identical in status, body and timing to the path where a message goes out (NFR-07).
- Limits: 60 seconds between requests and three per rolling 24 hours per account, plus a **separate per-source bucket**. The per-account limit alone does not stop someone spraying thousands of different addresses.
- `PersonEmail` changed in Salesforce and **S-01** has not yet run — a client typing the new address is not found and receives the uniform `202` with no mail. Bounded by the five-minute sync pass; the old address still reaches them until then.
- Two Person Accounts sharing an inbox cannot arise — Auth0 enforces one user per email address on the connection, so the second invite fails at **A-01**. That constraint is what makes this lookup unambiguous.
- The Salesforce dispatch call fails — the client has already seen `202`; the failure is recorded for support (**SP-01**) and the client can ask again after the 60-second gap.
- This flow is separate from authenticated password change (**C-09**) and advisor-triggered reset (**A-05**).

Salesforce:

- MW → SF: an inbound send-reset route carrying the Person Account id and the finished reset link. Salesforce merges the link and sends; it never assembles a URL, and it must not send while the field is empty.
- No password material is written to Salesforce. The reset link is handled as a secret on the same terms as the invite link — excluded from field history and reports, never logged.

---

### C-05 — Open My Profile

MoSCoW: Must  
As a logged-in client  
I want to open the My Profile hub  
So that I can reach released settings.

Expected behavior:

- When `profile_enabled` is true, My Profile is reachable from the app shell ([ADR-045](/01-constitution/constitution/#adr-045--nav-shell-v1-vs-v2-3-vs-4-tabs)) and from the gear control on the Personal Information screen.
- The hub shows the client’s name, avatar initials when no photo is present, and **Client since** when `Account.CreatedDate` (or mapped equivalent) is available via `/me`.
- The hub lists only sections for Must, Should, or Could stories that are released: Personal Information, Security, Legal, Log out, and version (when **C-13** ships). Notifications / push preference (**C-10**) and referrals (**C-17**) are Won't this delivery.
- The Push Notifications toggle row is omitted while **C-10** is Won't.
- When alerts are released, the top-nav bell opens notifications / Action Required per [10-alerts/02-specify.md](/05-specs/10-alerts/02-specify/).

Error and edge cases:

- Unauthenticated — Profile is not available; the app presents login.
- `profile_enabled` is false — Profile entry is hidden.
- A section’s story is not released — the row is omitted (no placeholder).

Salesforce:

- **SF → MW** (via `/me` / feature flags): display name, **Client since**, `Mobile_Feature_Flags__c.Profile_Enabled__c`.
- The hub does not write Salesforce.

---

### C-06 — View my personal information

MoSCoW: Must  
As a client  
I want to view my personal information on file  
So that I can confirm what OnePoint holds for me.

Depends on: C-05.

Expected behavior:

- Hub → **Personal Information** opens a read-only screen with header, avatar initial, **first name**, **Client since**, and **Edit Profile** (entry to **C-07**).
- Fields shown when populated; empty values render as an em dash (—). Values are never invented:

| Section | Fields |
|---|---|
| Personal Information | Occupation; employer; phone; email |
| Address | Street; city; state; ZIP |
| Suitability | Risk tolerance; time horizon; investment objective; liquidity needs; annual income range; net worth range |

- **Surname, date of birth and SSN are not held and not displayed** ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)). The client is addressed by first name, or by preferred name when one is set.
- Avatar initial is a single letter from the first name. A two-letter initial is not available and is not derived by splitting any other field.
- Full SSN/TIN is never displayed or editable, and no part of it is held.
- Footer states that profile data is stored in Salesforce and that changes are reviewed by the advisory team.

Error and edge cases:

- Profile API unavailable — show last successfully cached profile with a retry control, or an error with retry if no cache exists. Fields are never fabricated.
- Partial CRM data — show populated fields; blank fields show an em dash.
- Unauthorized or `profile_enabled` false — screen is not available.

Salesforce:

- Source of truth: Person Account (and FinServ suitability fields mapped in [data-model.md](/03-data/data-model/) §1) via **SF → MW** profile read.
- This screen does not write Person Account fields. Updates are proposals (**C-07**, **C-08**) until staff approval (**A-09**).

---

### C-07 — Propose profile field updates

MoSCoW: Must  
As a client  
I want to propose edits to my profile fields  
So that staff can review and apply them in Salesforce.

Depends on: C-06.

Expected behavior:

- **Edit Profile** opens the field set defined in **C-06**. Photo controls are omitted (**C-15** Won't).
- **Submit Changes For Review** creates a proposal. Person Account fields are not updated by this action ([ADR-022](/01-constitution/constitution/#adr-022--phase-1-explicit-exclusions)).
- **Cancel** discards unsaved edits and returns to read-only **C-06** without creating a proposal.
- **Validation before submit is a server call.** The app sends the draft to `PATCH /api/v1/profile`, which normalises it (trim, blanks to null) and returns either the cleaned draft or `400 profile_draft_invalid` carrying `fieldErrors` — `{ field, message }` per offending input, so errors mark the fields rather than the form. It **does not** modify Salesforce and does not create a proposal; the validated draft is then submitted to `POST /api/v1/profile/proposals`. Rules are deliberately permissive because Salesforce is the authority on what the CRM accepts.
- UI states: success (sent for review; pending proposal remains visible until staff acts); error (retry); warning (validation failures returned by the call above, shown before submit).
- Footer states that changes are reviewed by the advisory team.
- Staff approve/reject UI is covered by **A-09**.

Error and edge cases:

- Validation failure — submit is blocked; no proposal is created.
- Submit API failure — error state; form values are retained for retry.
- A pending proposal already exists — submitting a new proposal replaces the pending proposal; the prior pending proposal is marked superseded and cannot be approved.
- Staff rejects — on refresh, pending state clears; Person Account values are unchanged.
- Staff approves — on next Profile refresh, fields match Salesforce. If email changed, **C-20** applies.

Salesforce:

- App → MW → SF: proposal record (Person Account Id, field diffs, `submitted_at`, status `pending`) for the **A-09** queue.
- Person Account field values are written only on **A-09** approve.

---

### C-11 — View Terms of Use

MoSCoW: Must  
As a client  
I want to open the firm’s Terms of Use  
So that I can read the legal terms.

Depends on: C-05.

Expected behavior:

- My Profile → Legal → **Terms of Use** opens the Terms URL returned by `GET /api/v1/legal` in an in-app browser.
- The URL is not embedded in the app binary.

Error and edge cases:

- URL missing or unreachable — clear error; Profile hub remains usable.

Salesforce:

- No Salesforce involvement.

---

### C-12 — View Privacy Policy

MoSCoW: Must  
As a client  
I want to open the firm’s Privacy Policy  
So that I can read how my data is used.

Depends on: C-05.

Expected behavior:

- My Profile → Legal → **Privacy Policy** opens the Privacy URL returned by `GET /api/v1/legal` in an in-app browser.

Error and edge cases:

- URL missing or unreachable — clear error; Profile hub remains usable.

Salesforce:

- No Salesforce involvement.

---

### C-18 — Resume an existing session

MoSCoW: Must  
As a client who previously logged in  
I want the app to restore my session when I reopen it  
So that I do not re-enter credentials on every launch.

Depends on: C-02; local secure storage.

Expected behavior:

- On cold start, the app uses the stored refresh token to obtain an access token and call `/me` without presenting the login screen when the session is valid.
- Refresh token lifetime is 1 year (same as **C-02**).

Error and edge cases:

- Refresh expired, revoked, or user `disabled`/`removed` — local tokens are cleared; login is shown with a generic message.
- Transient network error — retryable wait state; tokens are retained unless Auth0 returns `invalid_grant`.
- Email changed under an active session — session is invalid; **C-20** applies.

Salesforce:

- No Salesforce write on resume. `Last_Mobile_Login__c` is updated only by interactive login (**C-02**).

---

### C-19 — Wait while account provisioning completes

MoSCoW: Must  
As an invited client whose CRM projection has not finished  
I want a clear account setup experience  
So that I wait instead of seeing an empty or broken Home screen.

Depends on: C-01 first authentication; the **S-01** projection still outstanding.

Expected behavior:

- **Ready means the first CRM projection has completed** ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)) — parent account filled, household rows created, active household resolved. Readiness is earned, not stamped: a last-synced timestamp written when the client record was created makes `/me` report ready with no household and an empty account name, which is the empty Home this story exists to prevent.
- The invite creates only the identity, the invite record, the token and an empty client account wrapper (**A-01**) — or, when the household was previewed first ([ADR-058](/01-constitution/constitution/#adr-058--preview-projects-the-household-before-the-invite)), fills in whatever of those is missing. The wrapper and the projected household may already exist; the identity and the mail never do. The graph is projected afterwards by **S-01**, which reads the change log from its last position, so a newly invited client appears as a change like any other ([ADR-057](/01-constitution/constitution/#adr-057--salesforce-sync-by-change-log)). A projection is also enqueued immediately after the invite response, off the request path — the periodic pass is the safety net, not the primary mechanism.
- **The household's data follows the projection, not the schedule.** As soon as that first projection gives the household a Salesforce account or an Orion household to read, its portfolio (E07), planning (E08) and team (E05) are pulled straight away, off the request path, rather than on their next scheduled pass. A newly invited client sees a populated Home, Portfolio and Planning within about a minute, not after the scheduled interval (15 minutes on deployed hosts).
- **The first sign-in pulls again** (**C-01**): the household's portfolio, planning and team are asked for straight away, whatever their age. It happens once per client, so it costs no more than one early pass. It covers a client who signs in before the invite's pull has finished, and one whose pull failed.
- An immediate pull is recorded on the household, not held in memory: it survives a restart or a deploy, is claimed by one instance only, and a second request for a household already waiting does not pull it twice. It spends the same Salesforce and Orion calls as the next scheduled pass, only sooner; the scheduled passes remain the safety net.
- Readiness is unchanged: it is still the identity projection above. Until a domain's first pull completes, its screens show their own empty or `unavailable` states, never invented figures.
- After authentication, if the projection has not completed, the app shows a dedicated waiting state with copy and a retry control.
- The app polls `/me` every three seconds for up to 120 seconds. When it reports ready, the app navigates to Home.

Error and edge cases:

- Timeout, or a projection that failed — show a contact-advisor fail state; no empty portfolio is presented as success.
- Retry starts a new 120-second polling window; while the projection is outstanding, remain on the wait state.
- Projection complete but `/me` errors — recoverable error state, not silent navigation to Home.
- **An immediate pull fails** (Salesforce or Orion does not answer) — the household keeps what it had, which for a new client is nothing, and the next scheduled pass tries again. No error reaches the client beyond each screen's own `unavailable` state, and an Orion failure clears nothing (E07).
- **The projection gives the household neither a Salesforce account nor an Orion household** — there is nothing to pull yet. The household is pulled when a later projection gives it one, as on the invite.
- **Several members of one household are invited or sign in at once** — the household is pulled once; a request for a household already waiting changes nothing.
- **The advisor cannot see that a projection is outstanding.** Salesforce shows `accepted` / `active` from the moment the client authenticates, so this state is invisible in the CRM. Failures reach support through **SP-01**'s sync-job record; advisor-side visibility would be a second write-back field and a separate decision ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)).

Salesforce:

- The wait UI does not write Salesforce, and no Salesforce field reflects the projection. A projection failure is a sync-job failure for **SP-01**; it does not move `Mobile_Invite_Status__c`, which is `accepted` by this point.

---

### C-24 — Accept Terms of Use and Privacy Policy

MoSCoW: Must  
As a client completing my first successful authentication  
I want to accept the current Terms of Use and Privacy Policy  
So that I can access the app under the current legal terms.

Depends on: C-01 or C-02.

Expected behavior:

- After successful authentication and before Home, the app calls `GET /api/v1/legal` for the current Terms and Privacy URLs and version ids, and presents both documents with required acceptance controls. `/me` signals whether acceptance is still outstanding.
- `POST /api/v1/legal/accept` stores the accepted Terms version id, Privacy version id, and timestamp on `ClientUser`.
- Home remains blocked until both current versions are accepted. The client is prompted again only when either configured version id changes.

Error and edge cases:

- Legal configuration or document URL is unavailable — Home remains blocked; show a retryable contact-support state.
- Acceptance write fails — retain the legal screen and show retry; do not record a partial acceptance.
- A stale app submits an old version — middleware rejects it and returns the current versions for acceptance.

Salesforce:

- MW → SF: write `Mobile_Terms_Accepted_At__c`, `Mobile_Privacy_Accepted_At__c`, and their accepted version-string fields to the authenticated Person Account.
- No legal acceptance is accepted from Salesforce; middleware is the acceptance system of record.

---

### C-25 — See profile proposal decision

MoSCoW: Must  
As a client who submitted a profile proposal  
I want to see whether staff approved or rejected it  
So that I know the outcome of my requested changes.

Depends on: A-09; alerts framework.

Expected behavior:

- An A-09 approval or rejection produces or updates an in-app Action Required item and Profile banner of type `profile_proposal_decided` ([10-alerts AR-07](/05-specs/10-alerts/02-specify/#ar-07--see-my-profile-proposal-decision)), with the outcome and reviewed timestamp.
- The item clears when the client dismisses it or views the decision detail. Approved profile values appear after **S-01** completes.

Error and edge cases:

- Alert delivery or refresh is delayed — the proposal status remains available through Profile refresh; the alert is retried idempotently.
- The client has multiple decisions — each proposal decision is independently identifiable; a newer decision does not overwrite an unread earlier decision.

Salesforce:

- No app-to-Salesforce write. **A-09 → middleware → alerts** is the decision-event path.

---

### C-26 — Use concurrent devices and revoke sessions

MoSCoW: Must  
As a client or platform operator  
I want concurrent devices to be supported and security actions to revoke all device sessions  
So that access is convenient without weakening account recovery controls.

Expected behavior:

- A client authenticates and retains valid sessions on multiple devices.
- **C-03** logout revokes only the refresh token for the current device.
- Middleware revokes all refresh tokens for the Person Account's Auth0 user on **A-04** disable, **A-07** removal, successful **A-05** advisor password reset, successful **C-09** password change, and `PersonEmail` change through **S-01/C-20**.
- **Successful redemption of a reset link revokes every refresh token** — whether the reset was advisor-triggered (**A-05**) or client-triggered (**C-04**), and **at the moment the link is redeemed** rather than when it was issued. Until reset ran through middleware there was nothing to revoke on: a client who reset their own password kept every other session alive.
  - *Amended 2026-09-11.* This read "at the moment the new password is set". Middleware never observes that moment: the password is set on the identity provider's own hosted page ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)), and the provider does not call back to say it happened. Redemption is the last moment middleware is in the exchange, so the requirement as written was not implementable — not merely unimplemented. Redeeming is also strictly **earlier** than setting, so the amended rule revokes sooner and fails safe: the observable cost is that a client who taps a reset link and abandons it is already signed out of their other devices and signs in again with the old password. The alternative — waiting for a signal that never arrives — is every other session staying alive indefinitely after a password reset, which is the gap this bullet was written to close. Behaviour is unchanged; the sentence now describes it.

Error and edge cases:

- A global revocation call fails — the originating action is reported failed and its mobile-status or password-change success state is not confirmed until revocation succeeds; the failure is recorded in **SP-01**.
- A device is offline during revocation — it loses access on the next token refresh or authenticated API call.

Salesforce:

- No session tokens or device identifiers are written to Salesforce. Salesforce-triggered actions invoke middleware, which performs the Auth0 revocation.

---

### AD-01 — Access the admin identity account

MoSCoW: Must  
As an administrator  
I want an admin account in the identity provider  
So that I can perform support actions outside the client role.

Expected behavior:

- Admin users exist in Auth0 and are provisioned by operations (not self-service, not via **A-01**).
- Admin authentication uses a role distinct from client.
- Advisors have no mobile app login (Workshop 3).

Error and edge cases:

- Client credentials presented to admin tooling — access denied.
- Advisor mobile login attempt — access denied.

Salesforce:

- Administrators use Salesforce for CRM support. This story does not create a Salesforce-provisioned mobile admin via invite.

---

### AD-03 — Impersonate a client

MoSCoW: Must  
As an administrator  
I want to use the mobile app as a specific client  
So that I can reproduce support issues.

Depends on: AD-01; target client `Mobile_Status__c` = `active`.

Expected behavior:

- The admin starts impersonation of an enabled client.
- Middleware creates `AdminImpersonationSession` with admin identity, client identity, and `started_at`.
- Session `/me` and APIs match that client’s view. No client approval step is required.

Error and edge cases:

- Target `disabled`, `removed`, or never invited — impersonation is blocked.
- Non-admin caller — access denied.
- Client data not ready — provisioning wait (**C-19**), not empty Home.

Salesforce:

- No Salesforce write. Audit is stored in middleware (**AD-05**).
- Impersonation does not modify Person Account fields and does not update `Last_Mobile_Login__c`.

---

### AD-04 — End impersonation

MoSCoW: Must  
As an administrator  
I want to end an impersonation session  
So that I return to my admin context.

Depends on: AD-03.

Expected behavior:

- Ending impersonation restores the admin context and sets `ended_at` on the audit row.
- If the app is killed during impersonation, the session remains open until the admin ends it or an idle timeout of 60 minutes elapses, at which point middleware sets `ended_at`.

Error and edge cases:

- No active session — no-op; admin context is shown.

Salesforce:

- No Salesforce write.

---

### S-01 — Keep identity in sync with Salesforce

MoSCoW: Must  
As a platform  
I want Person Account identity fields to sync to middleware and Auth0  
So that login email and display data remain accurate.

Expected behavior:

> **Deployed as of 2026-09-01**, with one caveat. SF → MW is the change-log delta described below;
> the poll runs on the identity worker's five-minute cycle rather than the agreed ~1 minute, and has
> not yet been exercised against a live Salesforce endpoint. MW → SF is a **push**, not a pull — see
> [ADR-057](/01-constitution/constitution/#adr-057--salesforce-sync-by-change-log), amended
> 2026-09-01. Status: [status.md](/04-integrations/status/).

- Name, `PersonEmail`, mobile status, and profile fields used by the app sync **SF → MW** from a **change log**: Salesforce records which User and Client Account records changed, and middleware queries only the delta since its last successful sync ([ADR-057](/01-constitution/constitution/#adr-057--salesforce-sync-by-change-log)). Not a full re-read of a batch.
- **MW → SF** is a push, not a pull: middleware writes each change to Callaway's Apex REST resources as it happens, carrying only the fields that changed. Five paths cover the list below — invite result, mobile status, last mobile login, legal acceptance, and the client's profile proposal. The profile-proposal *decision* comes back the same way, as a direct call from Salesforce, because a client is watching a `pending_review` state while it is worked (**A-09**, **C-25**).
- Multiple Person Accounts under one parent Account each have their own Auth0 user and `ClientUser`. `/me` is scoped only to the authenticated Person Account’s tree; clients cannot view another person's login or switch into a spouse's identity (**C-22** remains Won't).
- When `PersonEmail` or login display name changes, middleware updates Auth0 (**SF → MW → Auth0**) and invalidates active client sessions (**C-20**).
- **MW → SF** write-back includes `Mobile_Invite_Status__c`, `Mobile_Status__c`, `Last_Mobile_Login__c`, `Okta_User_Id__c`, `Mobile_Invite_Last_Resent__c`, `Mobile_Invited_By__c`, `Mobile_Invite_Last_Resent_By__c`, and the legal acceptance fields in **C-24**.
- Profile proposals are applied in Salesforce first (**A-09**); this sync then propagates values to middleware and Auth0.

Error and edge cases:

- Sync job fails — automatic retry; failure visible in **SP-01**. Auth0 email is not left partially updated without a recoverable failure record.
- Consumer offline for a period — it resumes from its last recorded position in the log rather than losing the window. A log entry is not deleted because one consumer read it.
- Log position lost or corrupted — fall back to a full read, which stays available for exactly this case; never silently skip forward to the head.
- Concurrent CRM edits — last successful Salesforce commit wins for Person Account fields; client changes still require **A-09**.
- Person Account deleted or merged — middleware fails closed for login when the Person Account mapping is broken; support remediates the mapping.

Salesforce:

- SF → MW: Person Account identity and profile fields (**C-06**) and household graph for `/me`.
- SF → MW → Auth0: `PersonEmail` and name when login identity changes; email changes revoke all refresh tokens (**C-26**).
- MW → SF: `Mobile_Invite_Status__c`, `Mobile_Status__c`, `Last_Mobile_Login__c`, `Okta_User_Id__c`, `Mobile_Invite_Last_Resent__c`, `Mobile_Invited_By__c`, `Mobile_Invite_Last_Resent_By__c`, and C-24 legal acceptance timestamps and version strings.
- Never written to Salesforce: passwords, refresh tokens, device biometrics.

---

### A-10 — Cancel a pending invitation

MoSCoW: Should  
As an advisor  
I want to cancel a pending mobile invitation  
So that an invitation sent in error cannot be completed.

Depends on: A-01; invite not accepted.

Expected behavior:

- The advisor runs **Cancel invitation** when invite status is `pending`, `sent`, or `failed`.
- Middleware sets `ClientInvite.status` = `cancelled` and **revokes the token** — revocation lives in middleware, which is what makes **C-01**'s “a cancelled token cannot complete sign-up” enforceable without depending on Auth0 having deleted anything ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)).
- Middleware deletes the incomplete Auth0 user created for the invite.
- Salesforce invite status shows `cancelled` (**A-06**).

Error and edge cases:

- Status `accepted` — cancel is unavailable; use **A-04** or **A-07**.
- Middleware cancel succeeds but Auth0 deletion fails — the invitation link still cannot complete sign-up; support is alerted (**SP-01**).
- Access required again after cancel — the advisor runs a new invite (**A-01**).

Salesforce:

- Surface: Person Account action **Cancel invitation**.
- MW → SF: `Mobile_Invite_Status__c` = `cancelled`; `Mobile_Status__c` cleared to `not_invited` when no prior accepted access existed; `Okta_User_Id__c` cleared.

---

### C-08 — Complete missing required profile fields

MoSCoW: Should  
As a client with incomplete required profile data  
I want to fill those fields from an alert or Profile cue  
So that my record is complete for compliance and servicing.

Depends on: C-07 proposal pipeline.

Expected behavior:

- Action Required item `missing_required_field` ([10-alerts AR-06](/05-specs/10-alerts/02-specify/#ar-06--complete-missing-profile-information)) deep-links to a form limited to the missing fields: phone (`PersonMobilePhone` or `Phone` — the phone requirement is satisfied when either field has a value), mailing street, city, state, and postal code. Email is required for the invite and is not evaluated as missing after invitation. **Birthdate is no longer evaluated** — it is not held ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface)), so a field the client cannot see cannot be reported as missing.
- My Profile hub shows an attention cue on **Personal Information** while required fields are missing.
- Submit creates a staff-review proposal identical to **C-07**.
- The alert and hub cue clear only after **A-09** approval and **S-01** sync populate every required field in middleware.

Error and edge cases:

- Alert dismissed without submit — hub cue remains until fields are populated via approved proposal.
- Submit fails — error shown; alert and cue remain.
- Staff rejects — alert and cue remain while fields are still missing.
- Required-field configuration error — login and Home remain available; the cue reflects middleware’s current missing-field evaluation once configuration is corrected.

Salesforce:

- Same proposal write path as **C-07** (**App → MW → SF**). Person Account values change only after **A-09**.
- The required-field set is supplied by middleware configuration consumed by alerts; it is not hard-coded in the app binary.

---

### C-09 — Change my password while logged in

MoSCoW: Should  
As a logged-in client  
I want to change my password from Security settings  
So that I can update credentials without using forgot-password.

Depends on: C-05.

Expected behavior:

- My Profile → Security → **Change Password** opens the Auth0 change-password challenge.
- On success, subsequent logins use the new password. If Auth0 invalidates existing sessions, the client completes **C-02** again.
- On success, middleware revokes all refresh tokens across the client's devices, including this device; the client signs in again (**C-26**).

Error and edge cases:

- Challenge fails or is cancelled — return to Security; password is unchanged.
- Network failure mid-flow — no password is stored in middleware; the client retries or uses **C-04**.

Salesforce:

- No Salesforce write. Passwords are never stored in middleware or Salesforce.

---

### C-20 — Re-authenticate after email change

MoSCoW: Should  
As a client whose login email was updated in Salesforce  
I want a clear prompt to sign in again with the new email  
So that I am not left on an invalid session.

Depends on: S-01 session invalidation on email change.

Expected behavior:

- When `PersonEmail` changes on the Person Account, **S-01** updates the Auth0 username and invalidates active client sessions.
- The email-change session invalidation revokes all refresh tokens across the client's devices (**C-26**).
- The app clears the local session and presents login with messaging that credentials were updated and to contact the advisor if needed (no account enumeration).
- Authentication succeeds only with the new `PersonEmail`.

Error and edge cases:

- Salesforce email changed but Auth0 update failed — **SP-01** records the failure; support repairs Auth0 to match Salesforce before login works.
- Client attempts the previous email — generic authentication failure until the new email is used.
- This path is not a voluntary logout (**C-03**).

Salesforce:

- Trigger: `PersonEmail` (and name when login display identity changes) on Person Account.
- SF → MW → Auth0: username/email update and session invalidation.
- No app write to Salesforce.

---

### AD-02 — List enabled client users

MoSCoW: Should  
As an administrator  
I want to list clients with active mobile accounts  
So that I can support access issues.

Expected behavior:

- The middleware admin API returns enabled clients with name, email, status, last login, and Salesforce Person Account Id.
- Each row links to the Person Account in Salesforce by Id.

Error and edge cases:

- No matches — empty list.
- Stale `Last_Mobile_Login__c` in Salesforce does not change the list; the list uses middleware `last_login_at`.

Salesforce:

- System of record for the list is middleware. Salesforce is opened by Person Account Id deep-link only. No Salesforce list view is required.

---

### AD-05 — Review impersonation audit history

MoSCoW: Should  
As an administrator  
I want to list past impersonation sessions  
So that support access is traceable.

Expected behavior:

- The admin API lists sessions: admin, client, start, end, duration.
- Records are retained in middleware per the platform retention policy.

Error and edge cases:

- No history — empty list.
- Session with no `ended_at` — listed as in progress.

Salesforce:

- Middleware is the system of record. No Salesforce mirror.

---

### SP-01 — Monitor failed user syncs

MoSCoW: Should  
As a support engineer  
I want to list failed user-data sync jobs  
So that I can remediate provisioning before clients are blocked.

Expected behavior:

- The operations view lists failures with Person Account Id, error, timestamp, and correlation id.
- Failed invites appear as `failed` on `ClientInvite` and on `Mobile_Invite_Status__c` (**A-06**).
- Each row deep-links to the Person Account in Salesforce.

Error and edge cases:

- No failures — empty list.
- Failure without Person Account Id — listed with correlation id only.

Salesforce:

- Deep-link by Person Account Id. Invite failure status is written by the invite lifecycle (**MW → SF**). No separate Salesforce sync-error object is required.

---

### SP-03 — Monitor invite funnel

MoSCoW: Should  
As an operations user  
I want invite funnel counts and conversion rates  
So that I can identify onboarding friction and follow up on client access.

Expected behavior:

- The operations view reports counts for invited, sent, accepted, first login, and failed invites, plus conversion rates for the trailing 7 and 30 days.
- Metrics are computed by middleware from the invite and authentication lifecycle and support drill-down to the Person Account through a Salesforce deep-link.

Error and edge cases:

- A lifecycle write or metric aggregation is delayed — the view labels its last calculated timestamp and retries the aggregation; it does not fabricate counts.
- A Person Account has been removed or merged — its historical event remains included in aggregate metrics, while the drill-down identifies that the Salesforce record is unavailable.

Salesforce:

- No new Salesforce object is created. Salesforce is used only for Person Account deep-links; middleware is the metric system of record.

---

### C-13 — See app version

MoSCoW: Could  
As a client  
I want to see the installed app version on Profile  
So that I know which build I am running.

Depends on: C-05.

Expected behavior:

- The Profile footer displays the local app version string from the binary.
- Minimum-version and force-update behavior are owned by [11-release/01-overview.md](/05-specs/11-release/01-overview/).

Error and edge cases:

- Version string unavailable — display `Unknown`; Profile remains usable.

Salesforce:

- No Salesforce involvement.

---

### SP-02 — Monitor in-progress syncs

MoSCoW: Could  
As a support engineer  
I want to see running invite and sync jobs  
So that I can confirm progress when a client reports waiting.

Expected behavior:

- The operations view lists in-progress invite and sync jobs with Person Account Id and `started_at`.
- Client-facing wait behavior is **C-19**.
- Each row deep-links to the Person Account in Salesforce.

Error and edge cases:

- Job exceeds the hung-job threshold — marked failed and appears in **SP-01**.

Salesforce:

- Deep-link by Person Account Id. Nothing in Salesforce reflects an outstanding projection — the Person Account reads `accepted` / `active` while the client waits ([ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite)), so this view is the only place the in-progress state is visible.

---

### C-10 — Set push notification preference

MoSCoW: Won't

---

### C-14 — Request deletion of my app account

MoSCoW: Won't

---

### C-15 — Change my profile photo

MoSCoW: Won't

---

### C-16 — Receive OS push notifications

MoSCoW: Won't

---

### C-17 — Refer a friend

MoSCoW: Won't

---

### C-21 — Complete MFA challenge

MoSCoW: Won't

---

### C-22 — Switch active household

MoSCoW: Won't

---

### C-23 — Unlock with biometrics

MoSCoW: Won't

---
