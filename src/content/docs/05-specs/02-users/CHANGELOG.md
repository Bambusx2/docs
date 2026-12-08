---
title: "E02 Users & Identity — Package Changelog"
---

## Unreleased — behaviour change, 2026-12-04

**A new client's portfolio, planning and team are pulled right after the invite and on the first sign-in,
not on the next scheduled pass.** Until now only the identity projection was queued after the invite; the
portfolio and planning passes run every 15 minutes on deployed hosts, so a newly invited client could open
the app to blank Home, Portfolio and Planning screens for up to 15 minutes. The task's acceptance criteria:
*portfolio, planning and team data are pulled right after an invite or the first sign-in*, and *a newly
invited client sees populated Home, Portfolio and Planning screens within about a minute, not 15*.

- **C-19** — the household's data follows the first projection: once it gives the household a Salesforce
  account or an Orion household, its portfolio, planning and team are pulled straight away. The first
  sign-in asks again, whatever the data's age. The request is recorded on the household (survives a
  restart, claimed once across instances); the scheduled passes stay the safety net. Readiness is
  unchanged. New edge cases: a failed immediate pull, a household with nothing to pull yet, several
  members at once.
- **C-01** — the first successful authentication asks for that pull.
- [data-model §1.3](/03-data/data-model/) — the household carries one due mark on
  `ClientAccount` for all three, with its reason and request time.
- No API field changes; OpenAPI is unchanged. ADR-054 is unchanged: it already makes the scheduled pass a
  safety net, and this extends the same rule from the identity graph to the household's data.

## Unreleased — invite and reset tokens travel in the URL fragment, 2026-11-18 (recorded 2026-12-04)

**The links are `https://{mobile-host}/invite/#{token}` and `/reset/#{token}`.** Middleware has sent
this form since 2026-11-19 (middleware #21, with the app change in onepoint-mobile #92); the bundle
still said `/invite/{token}`. Code ahead of contract, written down here.

- **Why:** a token in the path reaches the link host and can end up in its request logs; a fragment
  never leaves the device. The paths stay, so the app associations and the fallback routes still match.
- **What does not change:** the token, its storage and its rules (ADR-052); Salesforce merges the URL
  as given; the redeem and complete routes.
- **The app accepts only the fragment form.** No real invitation had been sent when it changed.
- Recorded as *Amended 2026-11-18* notes, the earlier text left as it was: ADR-052 (and ADR-048's
  boundary clause), A-01 and C-01 in 02-specify.md, `links/redeem`, `appLink` and `resetLink` in
  openapi.yaml, and the `send-reset` sample in salesforce.md. `info.version` is unchanged: the fields
  are the same strings, and Salesforce, which reads them, does not parse them.

## Unreleased — Salesforce contract, 2026-12-02

**`person-details` carries `orionHouseholdIds`, a list; `orionHouseholdId` is removed.** The household's
Orion households (OnePoint's client entities), as bare ids. It is a household attribute: every member
of a household sends the same list. The identity sync stores it on the household as
`ClientAccount.orion_household_ids` ([data-model §1.1](/03-data/data-model/#11-clientaccount)),
replacing the whole list on every sync. What the portfolio does with several is E07's
([CHANGELOG](/05-specs/07-portfolio/changelog/)). No mobile-facing field changes; OpenAPI is unchanged.
Supersedes the 2026-10-28 entry below.

## Unreleased — behaviour change and contract amendment, 2026-10-22 (OpenAPI 1.3.0)

**A password refused as previously used gets its own answer, `400 password_reused`.** Today every
`INVALID_PASSWORD` from Salesforce becomes `password_policy`, so a client who re-enters an old password reads
“Your password does not meet the account requirements” and has no way to tell what to change. Salesforce
already says why (`UNKNOWN_EXCEPTION: invalid repeated password`, confirmed in a sandbox debug log and a live
response); middleware now recognises that one reason on the password setter and answers
“You’ve used this password before. Choose a different password.”

- **Behaviour change** — C-01 / C-04 edge cases: `password_reused` for the repeated-password refusal;
  `password_policy` keeps every other refusal, including an unrecognised reason. Both leave the token live.
- **Salesforce pack** — §5.2 documents the `setPassword` call and its response mapping, with the observed
  body. Asks Callaway to confirm the wording or give the refusal its own code.
- **Contract amendment, not a behaviour change** — `POST /api/v1/links/complete` and the current
  `LinkRedeemResponse` (`identityUsername`, `expiresIn`; `setPasswordUrl` removed) are added as middleware
  has served them since `4ae8705`. That was code ahead of contract. Its `400 password_policy` and
  `503 unavailable` are declared as served.
- A-05, C-01 and C-04 no longer say an Auth0 set-password ticket is minted at click time.

Open:

- **App** — `password_reused` must be added to the app's error type, gateway allowlist and localised strings.
  The app reads the code, not the message, so until then it shows its generic text for the new code.
- **Security review** — that middleware handles the password in transit (the `/links/complete` design) has no
  ADR in this copy of the bundle. A draft ADR-069 was discarded on 2026-10-22; one should be filed with
  OnePoint security review.
- `503` on `/links/complete` is what is served; whether the contract should keep it or the code move to
  `500` (the status this contract uses elsewhere for a provider failure) is to be decided.
- C-26's text still places the reset revocation at redemption only; the code also revokes before the password
  is set. Not changed here.
## Unreleased — Salesforce contract, 2026-10-28

**`person-details` carries `orionHouseholdId`.** Callaway added it on 2026-10-27: the bare Orion
household id from the household Account's `Orion_Household_Id__c`, `null` when there is none. The
identity sync stores it on `ClientAccount.orion_household_id` ([data-model §1.1](/03-data/data-model/#11-clientaccount)),
overwriting on every sync. No mobile-facing field changes; OpenAPI is unchanged. Recorded here because
the identity sync is this pack's, and because the field arrived ahead of this entry — middleware landed
it first (code ahead of contract).

## Unreleased — contract amendment, 2026-09-13 (OpenAPI 1.2.0)

**`403` declared on all five client `/profile` routes.** C-06's last acceptance criterion —
*"Unauthorized or `profile_enabled` false — screen is not available"* — had **no declared response for
its second half**. The routes have answered `403 feature_disabled` since they were built; the contract
declared `200`/`401` only.

These are **amendments, not behaviour changes.** Every status and every nullability below is what
middleware already returns and has returned for some time, verified against the code during the
2026-09-13 completion audit. What was missing was the declaration. Filing them changes no C# and no
client-visible behaviour; it stops the contract describing an API that does not exist.

Each was found by the same mechanism: a Swagger annotation pass on 2026-09-12 filled in the responses
the generated document had never carried, and the field-level comparison against these packs found
where the two disagreed.

### Scope, deliberately narrow

The five client routes: `GET /profile`, `PATCH /profile`, `GET /profile/completeness`,
`GET /profile/proposals`, `POST /profile/proposals`. Not
`POST /profile/proposals/{proposalId}/decision`, which is the Salesforce service-credential route and
is not gated on a client household flag.

The domain is refused **once**, for the whole domain, so the code and message are identical across all
five — stated in the description rather than left for a client to infer from five separate entries.

### Not amended here, and why

The 2026-09-13 audit found four other drifts on the E02 surface. None of them maps to an acceptance
criterion in `02-specify.md`, so none moves the pack's score, and each needs a decision rather than a
transcription:

| Drift | Why it is not in this amendment |
|---|---|
| `/admin/*` and `/ops/*` answer `401` where this contract declares `403` alone | A missing declaration, but the fix may be to the **code**: an absent token on an admin route arguably should be `403` to keep the admin surface opaque. That is a security decision, not a documentation one |
| The declared `403` on those routes carries an `Error` body they **never send** | The `403` is written by the authorization middleware, which has no `OnForbidden` hook in this app, so the response is genuinely bodiless. Either declare it bodiless or add the hook — again a decision |
| `POST /admin/impersonation/start` answers `400` on a blank `sfPersonAccountId` | Trivial, but belongs with the two above |
| All four `/portal/*` answer `400`; `POST /portal/disable` also answers `409` | Same |

They are recorded here so the next pass inherits the list rather than rediscovering it.

### Versioning

OpenAPI `info.version` **1.1.0 → 1.2.0**. Minor: a new response on five existing operations.

Pack spec version and bundle `VERSION` unchanged.

## Unreleased — specify changes pending

**Scope — the invitation and reset path is settled end to end, and five ADRs replace what this pack had been hedging.** No version number and no date: the root bundle has not been re-released, and a pack must not claim a released number ahead of it.

[ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce) and [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) are now **Accepted**; [ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous) and [ADR-054](/01-constitution/constitution/#adr-054--the-identity-graph-is-projected-after-the-invite) are new and Accepted; [ADR-007](/01-constitution/constitution/#adr-007--okta-invite-via-middleware) is **Superseded** on its *"and sends email"* clause and on the implicit reading that the link was the provider's set-password URL. Everything else in ADR-007 stands — invite-only access, no self-sign-up, `PersonEmail` as the identity-provider username, and the SF → middleware → provider chain.

**The invite call is synchronous.** `POST /api/v1/invites` completes provisioning and answers `200` with the invite id, the identity subject and the finished App Link. It has to: Salesforce sends the message now, and a `202` carries no link. `Idempotency-Key` becomes **required** rather than optional — a blocking call-out that times out on Callaway's side and retries must not produce a second identity, and under a synchronous shape that timeout is realistic rather than theoretical. **A-01** consequently loses `syncing`: the message only goes out once the invite is `sent`, so nobody ever observes the intermediate state. It stays in the enum and the Salesforce picklist for records that already carry it, and the two places that still read it as a live state — **A-10**'s cancellable statuses and **SP-02**'s Salesforce note — are corrected.

**Salesforce sends both client-facing messages; middleware never dispatches mail.** The *"who dispatches is a separate question and is not settled"* hedge in **A-01** is gone, because it is settled. **A-05** moves with it: advisor-triggered reset now returns a `resetLink` on the response and Salesforce sends it from a second template, which withdraws the carve-out that described reset mail as provider-delivered. §9's **SMTP relay** item therefore closes as **not required** rather than as done, and the transactional-email-provider line is deleted — it existed only to brand a message the provider no longer sends. The email port stays behind configuration, so the fallback survives if compliance later restricts Salesforce delivery.

**The person arrives in the invite request, and the household is projected afterwards.** Creating an identity needs an email address and a first name. The multi-object CRM read that filled the household was sitting inside the advisor's click and made the invitation depend on Salesforce read credentials that are themselves an open item; **A-01** now takes `personEmail`, `firstName` and `preferredName` in the body and reads nothing. **S-01** projects the graph, claiming rows oldest-first so a client invited seconds ago is first in the queue, with a projection also enqueued straight after the invite response.

That forces **C-19** to be rewritten rather than adjusted. It read *"Depends on: A-01 invite in `syncing`"* — a trigger that can no longer occur — and its Salesforce sentence promised the CRM would show `syncing` until middleware completed. Readiness now means **the first CRM projection has completed**, not that a timestamp was set when the client record was created. That distinction is the whole story: a stamped readiness makes `/me` report ready with no household and an empty account name, which is the empty Home C-19 exists to prevent. The cost is stated rather than hidden — while a client waits, Salesforce shows `accepted` / `active`, so an advisor cannot see that the projection is outstanding. Failures reach support through **SP-01**; advisor-side visibility would be a second write-back field and a separate decision.

**"Single-use" is now defined in C-01, and the obvious reading was wrong in a way that breaks invitations in the field.** Opening the link does **not** spend the token — corporate mail scanners fetch URLs before a person sees them, and a token spent by a scanner kills the invitation in transit, telling the client their invitation is invalid before they have touched it. The token is spent when the password is **successfully set**, and redemption is idempotent inside a 15-minute window so a client who loses signal or closes the app can resume without asking an advisor for a new one. Unknown, spent, cancelled and removed answer with **one** failure shape (NFR-07). The `(Proposed)` markers and the note that the bullet was *"currently untrue in the field"* go with them.

**C-04 was outside the flow entirely and is now inside it.** It described the identity provider's hosted forgot-password page, which meant a client-initiated reset never reached middleware — so nothing could revoke that client's other sessions. It now calls `POST /api/v1/auth/request-reset`, which answers `202` whoever asked, mints a reset token on the same mechanism as the invitation, and calls Salesforce to dispatch **off the response path**: a response that is slower when the account exists is an enumeration oracle exactly as much as a different status code would be. **C-26** gains the matching rule — successful redemption of a reset link revokes every refresh token, at the moment the password is set rather than when the link was issued.

One decision is written into **C-04** rather than left open: a client who was invited but never activated **may** use forgot-password, and the reset link sets their first password. They already have an identity and a `ClientUser` row from **A-01**; sending them back to an advisor for a resend when they can demonstrate control of the mailbox costs a support call and buys nothing.

**[status.md](/04-integrations/status/) resolves the invitation-email row and gains the build list it implies.** Three read-only Person Account fields, two templates, and the inbound send-reset route — the last of which is blocked and still undecided between an Apex REST endpoint and a record-triggered Flow, and until it exists **C-04** mints a token that nothing dispatches. Two conditions remain outstanding with Callaway and are named as such: compliance sign-off covering **both** messages, and App Link carriage. Building proceeds on the decision; sending real client mail does not.

**One stale field removed from [10-alerts AR-06](/05-specs/10-alerts/02-specify/#ar-06--complete-missing-profile-information).** It still listed `birthdate` among the fields whose absence raises a missing-information alert, after [ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface) removed the field and **C-08** stopped evaluating it in 1.1.0. The alert named a field the client cannot see and had no form to deep-link into.

`05-contracts/openapi.yaml`, `05-contracts/salesforce.md` and the global `okta.md` carry the same shift and are changed separately; this entry covers behaviour only.

**2026-08-31 — `ProposalDecisionSummary` declares the note it has been serving, and a C-26 timing question is raised.**

`05-contracts/openapi.yaml` only; no story text changed.

- `ProposalDecisionSummary` gains **`reviewNote`** (optional, ≤500). `ProposalDecisionRequest` has accepted the field since 2026-08-27 and middleware has persisted and returned it on `GET /api/v1/profile/proposals` since 2026-08-30 — so the read half of an agreed field was undeclared, and the response carried a key the schema omitted. Code ahead of contract, which is documentation debt rather than unbuilt behaviour, but this is the one field that makes a rejection actionable: a client coding to the schema alone had no reason to read it, and would have shown "rejected" with no reason beside it. Declared **omitted, never null** when there is none, matching the wire — including on `superseded`, which nobody reviewed. Until Callaway's decision call-out ships, no note is ever sent, so absence is the ordinary case and not an error state.

- **Still not declared, and unchanged here:** `ProposalDecisionRequest.personAccountId`. It is in the agreed 2026-08-17 payload, the endpoint verifies it against the proposal and refuses a mismatched pair with `400`, and the schema comment already says "send it" — but adding a property is a different judgement from adding one the client reads, and it belongs with the spec owner rather than in an edit made alongside it.

**2026-09-11 — `attentionRequired` is served; `attentionBannerText` deliberately is not.**

`05-contracts/openapi.yaml` only; no story text changed.

Both fields were declared and omitted, described as "served once the E10 Action Required pack lands"
because "unread" is alert read-state E02 was said not to hold. E02 holds it now:
[ADR-036](/01-constitution/constitution/#adr-036--alert-persistence-model) puts alert types on
**virtual compute at read time** and permits dismiss state to be stored, so a decided proposal with no
seen stamp *is* the `profile_proposal_decided` alert, and the stamp is E02's because E02's own routes
set it — `GET /profile/proposals` clears it by being read, which is C-25's "views the decision detail".
No alert table is created; building one would contradict ADR-036 rather than implement it.

`attentionBannerText` stays omitted on purpose. The state is available, the **wording** is not: E10 owns
the copy, its "alert copy freeze + client acceptance" is an open item, and AR-02 requires client-safe
strings. A boolean needs no copy and ships; a banner string would have to be invented here and put in
front of real clients ahead of the freeze. Splitting them ships the half that is ready without
pre-empting a decision that is not ours.

**2026-09-11 — A-01's idempotent replay no longer promises the original link.**

`02-specify.md` only; no contract or code change.

The clause read "a retry carrying the same `Idempotency-Key` returns the original result, **including
the original link**". That is not reproducible and deliberately so:
[ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)
hashes the token at rest, so after the first response the plaintext exists nowhere in middleware.
Honouring the sentence literally would mean holding invitation plaintext for the length of an
idempotency window — possession of a link permits activation, so that is a stored credential, and
storing one is precisely what ADR-052 refused.

The requirement underneath it is
[ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous)'s — *a retry
must not produce a second identity* — and that is met: the same invite row is completed again against
the same Auth0 user. Re-minting is safe because a retry means Callaway never received the first
response, and they send nothing until they do, so the token being replaced was never delivered to
anyone. Behaviour is unchanged; the sentence now describes it.

Filed here as well as in the story because the C-26 entry below sets the rule that filing means this
ledger, and an amendment recorded in only one of the two places is the drift both entries exist to
stop. Same date, same class of change, same treatment.

**2026-09-11 — C-26's revocation timing: amended, and now settled.**

The clause raised below is amended to read "**at the moment the link is redeemed** rather than when it
was issued". Behaviour does not change — middleware has revoked at redemption since the entry below
was written — and no code moves with this entry; the sentence now describes what the code does and
what it is able to do.

Taking the decision the way the entry below asked for: the alternative was to accept C-09's client
assertion (`POST /api/v1/auth/password-changed`) as the mechanism, and that is rejected. Middleware
does not verify it, so an app that completed a reset and never sent the call would leave every other
device signed in — the precise hole C-26 exists to close, reopened by trusting an unverified caller.
Redemption is observable, unforgeable and strictly earlier, so it fails safe. The residual is small
and worth naming: a client who taps a reset link and abandons it is signed out of their other devices
and signs back in with their old password.

Filed rather than left open because an unfiled deviation and a defect are indistinguishable to
everyone downstream — see `DONE.md` §4, which counts an
unfiled one against the pack and an amended one not at all.

**Raised, not changed — C-26's revocation timing.** *(Superseded by the entry above, 2026-09-11.)* The story reads "successful redemption of a reset link revokes every refresh token … at the moment the new password is set rather than when the link was issued". The password is set on the provider's hosted page and middleware never observes it: the only signal it had was the client asserting it on `POST /api/v1/auth/password-changed`, which middleware does not verify, so an app that completed a reset and never sent that call kept every other device signed in — the exact hole C-26 exists to close. Middleware now revokes at **redemption** instead, the last point on the path it performs itself, which satisfies the story's headline sentence but not its qualifying clause. It is earlier than the story says and later than **A-05**'s existing revoke-on-initiation. The clause needs either amending to say "when the link is redeemed" or an explicit decision that C-09's client assertion is the accepted mechanism; whichever way it goes, the sentence and the code should not disagree.

**2026-08-27 — identity provider named, and the proposal-decision vocabulary settled.**

[ADR-055](/01-constitution/constitution/#adr-055--auth0-is-the-client-identity-provider) records
**Auth0** as the client identity provider, adding a third superseded clause to ADR-007. This pack carried
72 references to the previous provider; all are renamed. Three things did not change and are worth stating:
the invite chain itself, `PersonEmail` as the username, and `Okta_User_Id__c`, which keeps its name because
it is a deployed Salesforce field at Callaway — read it as *the IdP subject*.

- `ProposalDecisionRequest` now accepts **`reviewNote`** (≤500). `Review_Note__c` already existed on the
  object and **C-25** already showed the outcome to the client, so a rejection could be displayed with no
  reason attached. The decision timestamp is still not accepted: middleware stamps its own clock, so a
  caller cannot backdate an audit row.
- **The proposal payloads are agreed, and the contract now matches them.** Callaway accepted the two
  payloads on 2026-08-17. `ProposalDecisionRequest` had declared `decision` / `reviewedBySfUserId`; it now
  declares `proposalId`, `status`, `reviewedAt`, `reviewedBy`, `reviewNote` — the agreed names. `reviewedAt`
  is the reviewer's clock, not middleware's: the audit answers when the person acted. `proposalId`
  round-trips so an outcome can be matched to its request after a double submit or a timeout.
- **What is still open on A-09 is not the payload but the scope.** Callaway's reply raised it: OnePoint has
  not said which fields need a reviewer's confirmation and which a client may simply change. Fields in the
  second group need no proposal, no Task and no return payload. Recorded in `salesforce.md` with OnePoint as
  owner.
- **[ADR-057](/01-constitution/constitution/#adr-057--salesforce-sync-by-change-log) — sync moves to a
  change log**, both directions. **S-01** described a scheduled batch and **C-19** claimed rows oldest-first;
  both now read a delta from the last position, and MW→SF becomes a log Salesforce pulls rather than a write
  per event. The profile-proposal decision is the one documented exception and stays a direct call, because a
  client is watching a `pending_review` state while it is worked.
- **`PATCH /api/v1/profile` documented properly**, after being briefly and wrongly deleted from the contract
  during this pass. It is implemented (`ProfileEndpoints.cs` `MapPatch`) and the code attributes it to
  **C-07**; the specify simply never mentioned that validation is a server call. C-07 now describes it, and
  the contract now carries the `400 profile_draft_invalid` shape with its `fieldErrors` array — which the
  contract had never documented even before the deletion.
- Editorial: Workshop 12 added to the source trail; the 24 Aug correction narrative moved out of the A-01
  error list and into this log, where it belongs; `05-specs/README.md` ADR index corrected — it still listed
  007 as live and omitted 048 and 052–055.

## 1.2.1 — 2026-08-18

**Scope — one open item recorded against the profile-proposal payload. Patch: nothing in the contract changed, and nothing is built from this.**

The Salesforce pack §4 now carries the payload shape Neopix proposed to Callaway for
[C-07](/05-specs/02-users/02-specify/#c-07--propose-profile-field-updates) → [A-09](/05-specs/02-users/02-specify/#a-09--review-client-profile-proposals) → [C-25](/05-specs/02-users/02-specify/#c-25--see-profile-proposal-decision), and the three ways it differs from what is built. It is unanswered, so it is written down as a question rather than folded into the field tables — the same posture the pack already takes with [ADR-051](/01-constitution/constitution/#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue) on the carrier.

The two differences that cost something are worth stating outside the pack as well:

- **`proposalId` is not on the wire.** Middleware generates it before the call — the row is committed first — but does not send it, so correlating a decision back to a request depends on Salesforce returning an id it was never given. That holds until a client submits twice, or a call times out after the Salesforce record was already created.
- **`reviewNote` has nowhere to arrive.** `Review_Note__c` exists on the object and C-25 shows the outcome to the client, but the decision endpoint accepts no note — a rejected client is given no reason.

Field naming (`status` / `reviewedBy` against the contract's `decision` / `reviewedBySfUserId`, and `reviewedAt` which is not accepted) is cosmetic beside those two, but has to settle in one direction before either side builds.

The **delivery mechanism is not in question**: the decision already arrives as a direct call on completion rather than through the change log, which is what a `pending_review` state the client is actively watching requires. That half is built and matches the contract.

This item is independent of the carrier question. A Task in a Queue would carry the same fields, so resolving ADR-051 does not resolve this and resolving this does not resolve ADR-051.

## 1.2.0 — 2026-08-17

**Scope — the invitation path is specified end to end, and four decisions are written down that were previously agreed only in meetings.** Minor rather than patch because the contract gains two response fields and one endpoint changes shape.

Two new ADRs, both **Proposed** — nothing here is built from until they are accepted:

- **[ADR-051](/01-constitution/constitution/#adr-051--profile-edit-review-as-a-salesforce-task-in-a-queue)** — profile-edit review as a Salesforce **Task in a Queue**, from the 13 Aug security review. It replaces `Mobile_Profile_Proposal__c` as the carrier and changes nothing about the behaviour: review before write, no direct client write, per ADR-022. The ADR lists six things a standard Task must be able to answer first — `superseded` status and supersede semantics between two open records are the two the primitive does not carry natively. **A-09** and the Salesforce pack now say build against the custom object until this is accepted.
- **[ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time)** — `{token}` in the **C-01** link `https://{mobile-host}/invite/{token}` is an opaque, single-use, non-expiring token issued by middleware and exchanged for a freshly minted provider set-password link **when the client clicks**. The bundle had never said what `{token}` was, and the implementation read it as the provider's URL percent-encoded into the path.

That reading was harmless while middleware both minted and sent the message. It stopped being harmless twice over. ADR-048 hands dispatch to Salesforce, which would put an account-takeover credential into the CRM — the unresolved third acceptance condition of that ADR. And Callaway's quick action can now **save an invitation without sending it**, so minting and dispatch are separated by an arbitrary interval and a credential minted on Monday may be dead on Thursday.

It also settles a contradiction the pack has carried since lock: **A-01** says *"Invitations do not expire"*, while a provider ticket expires on the provider's schedule and the message middleware sends says so in its own body. Under ADR-052 the clause becomes enforceable, because the token is middleware's own record and **A-10** cancel or **A-07** remove invalidates it without depending on the identity provider having deleted anything.

**Salesforce built its side ahead of ratification (14 Aug), and the pack now records what exists.** The Person Account carries one quick action reading **Invite to Mobile App**, relabelling to **Resend Mobile App Invite** once an invitation exists; it edits client detail and suitability, saves without sending, previews, and sends. Two build constraints follow and are now written into **A-01**, **A-02** and the Salesforce pack §3:

- **Middleware originates every invitation.** The action calls `POST /api/v1/invites`; Salesforce does not provision an identity or mint a link. The identity must exist before any link is valid, and the mapping created by that call is what makes the client's first `/me` resolve rather than return an opaque `401`. Who *dispatches* the message is ADR-048's separate question.
- **Each label must call its own route.** The **A-02** limits — 60 seconds, three per rolling 24 hours — are enforced in middleware under an advisory lock. A Salesforce-side send that does not traverse `.../resend` bypasses them, and they exist because cancel-then-reinvite could otherwise mail a client without bound.

**NFR-05 corrected.** It still read *"SSN last-4 only when present on Person Account"* — dead text since [ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface) removed the field in 1.1.0. An implementer satisfying it literally would have built the field the ADR forbids. The same stale phrasing is corrected in `01-overview.md` §3 and its product-constraints table. The rule is now stated as the allowlist enforces it: the field is not held, so nothing inspects its digits — a validator that counted them would mean it was.

**`AD-05` shape adopted, not degraded.** `GET /api/v1/admin/impersonation` declared a bare array; the endpoint returns `{items, total, limit, offset, hasMore}`. NFR-06 retains sessions for two years, so an unbounded response grows without limit. The contract now declares the paged envelope and the `limit` / `offset` parameters. Recorded as change control rather than a defect: the contract had assumed a shape rather than decided one.

`05-contracts/openapi.yaml` adds `Invite.inviteToken` and `Invite.appLink` (both absent until ADR-052 is accepted) and the `ImpersonationSessionPage` schema.

**Two contract defects fixed in `InviteFunnelPeriod`,** found while rebuilding the Postman assertions against the contract rather than against the endpoint:

- A stray `'401': ServiceCredentialRejected` sat **inside `properties`** — a response object where a schema property belongs. It parsed, so nothing complained, and it made `401` a field of the funnel period. `GET /ops/invite-funnel` is admin-authenticated and already declares its `403`, so a service-credential response never belonged in this schema.
- `acceptanceRate` and `firstLoginRate` are now `nullable`. **SP-03** makes middleware the metric source of record and requires an undefined rate to be reported as null; the schema typed them as plain floats, so the one behaviour the story is explicit about — never a fake 0%, because that reads as a measured failure rather than absent data — was untypeable.

Known and deliberately not changed: `Profile.preferredName` is declared in the contract and served on `/me`, but `GET /profile` does not return it. That is contract-ahead-of-code — unbuilt behaviour a client may already be coding against — and it belongs on the build backlog, not in an edit that quietly deletes the requirement.

**Front-matter drift fixed.** The overview read *Package version 1.0.2 / 2026-07-28* while this changelog recorded 1.1.0 on 13 Aug — so anyone following the `output/AGENTS.md` pack checklist, which opens with "confirm bundle version", got the wrong answer from the first file they read.

§9 Open items now separates ratification from construction: the SMTP relay is held pending **ADR-048**, whose remaining conditions are Callaway's compliance answer and App Link carriage; the set-password-link condition is answered by ADR-052 if accepted. **ADR-051**'s six carrier requirements and **ADR-052**'s decision are listed with owners.

## 1.1.0 — 2026-08-13

**Scope — surname, date of birth and SSN leave the mobile surface** ([ADR-050](/01-constitution/constitution/#adr-050--identifying-client-fields-removed-from-the-mobile-surface), Accepted). Decided at the security review of 13 August, whose subject was breach blast radius rather than display: a first name beside a portfolio value is weak linkage, a full name with a date of birth and an SSN fragment identifies a person and everything about their money.

Minor rather than patch because the client contract loses three response fields.

**C-06** drops date of birth and SSN from its field table and shows a first name, or the preferred name when one is set. The avatar carries a **single** initial — a two-letter one cannot be produced without the surname, and deriving it by splitting another field would recover exactly what was removed.

**C-07** can no longer propose the three fields. **C-08** stops evaluating birthdate as a missing required field: a field the client cannot see cannot be reported to them as missing, and the alert would have no form to deep-link into.

`05-contracts/openapi.yaml` removes `lastName`, `dateOfBirth` and `ssnLast4` from `Profile`, adds `preferredName`, and records on `ProfileProposal.fieldDiffs` that the three are rejected on submit.

Two things this does **not** do, both stated in the ADR so nobody reads more into it than it says. It does not remove the surname from the system — it survives in `Account.Name` on the household and in `FinServ__FinancialAccount__c.Name` on every account, which are the labels a client recognises their accounts by, plus `family_name` at the identity provider and usually inside `PersonEmail`. And it is not encryption at rest, which the bundle still does not specify anywhere.

One consequence worth naming as a gain: Callaway derived `ssnLast4` by truncating `FinServ__TaxId__pc` — the **whole** Tax Id — inside Apex. Dropping the field removes the only reason anything in the call path reads a full SSN, which is a better answer than encrypting it and settles the question Callaway raised in the same session.

## 1.0.2 — 2026-07-29

Correction to §9 Open items — no scope or behaviour change.

- The **transactional email provider** entry added in 1.0.1 described the invitation as something the identity provider sends, so that a real provider was needed before its template could carry OnePoint wording or the C-01 App Link. That is not the arrangement the bundle specifies: `04-integrations/auth0.md` puts "create user + invite email" on the middleware, and `03-data/data-model.md` §1.3 repeats it. The middleware composes and sends the invitation; the provider only mints the set-password link.
- §9 therefore now carries two separate items. **A-01 / A-02 / C-01 need an SMTP relay and a verified sender domain** — that is the blocker. The IdP's own email provider affects **A-05** password-reset branding only, because that message is still delivered by the provider.
- The deep-link row was reworded to point at the relay rather than the provider. Its substance is unchanged: until the relay and the App Link registration both land, the invitation opens a browser page rather than the app.

## 1.0.1 — 2026-07-28

Contract completion and validation pass — no scope or behaviour change; every edit closes a gap against an already-accepted story.

**Validation pass.** The first reconciliation compared endpoint paths only and found nothing further. Comparing method, security scheme, status codes and every schema field against the shipped middleware found six more gaps:

- All eight Salesforce-credential operations now declare the `401` they actually return (`ServiceCredentialRejected`), which the collection had been asserting all along.
- Added the `adminBearerAuth` scheme and applied it to the seven `/admin` and `/ops` operations. They previously declared plain `bearerAuth`, so nothing in the contract said a client token is refused there.
- Documented rate limiting once in `info.description`, separating the uniform transport limiter from the business limits the specify defines (A-01, A-02, A-05). Repeating `429` on 24 operations would have buried that distinction.
- Added `MeResponse.impersonated` (**AD-03**), returned by middleware but absent here.
- `Profile.clientSince` (**C-06**) and `Profile.editStatus` / `pendingReviewSince` (**C-07**) were specified and unimplemented; both are now built. `attentionRequired` and `attentionBannerText` stay declared but unserved — they are alert-driven and belong to the **E10** pack, which the schema now says.
- `ProposalDecisionSummary.status` corrected to `[approved, rejected, superseded]`. The enum had been written from the story text without checking the implementation, which returns every non-pending proposal. `superseded` is worth keeping distinct: the client replaced that submission themselves, so nobody reviewed it — unlike `rejected`, which is an answer they are owed.
- `ProposalDecisionRequest.reviewedBySfUserId` added. **A-09** requires that "approver identity and decision timestamp are recorded for audit", but the call-out carried only the decision, so nothing could say who changed a client's record. Optional, to keep an existing call-out working.
- §9 Open items gained the **transactional email provider** and widened the deep-link row. Neither was recorded anywhere in the bundle, yet together they block **A-01**, **A-02** and **C-01**.

- Added `GET /api/v1/legal` + `LegalConfig` schema. **C-11**, **C-12**, and **C-24** all required Terms / Privacy URLs and version ids from middleware configuration, but no contract exposed them.
- Reconciled the contract with the shipped middleware — five routes existed in code with no contract entry. Added `GET /api/v1/admin/clients` (**AD-02**, `ClientUserPage` / `ClientUserSummary`), `GET /api/v1/profile/completeness` (**C-08**), `GET /api/v1/profile/proposals` (**C-25** decided list), `POST /api/v1/profile/proposals/{proposalId}/decision` (**A-09** → **C-25**, service credential only), and `POST /api/v1/auth/password-changed` (**C-09**). Paths and payload shapes follow the implementation, which shipped first.
- `MeResponse.user` now carries `clientSince`, `preferredName`, and `avatarInitials` — shown by **C-05** but previously absent from the contract.
- `Profile` now types the **C-06** suitability object per data-model §1.2, and adds `clientSince` plus the proposal workflow fields (`editStatus`, `pendingReviewSince`, `attentionRequired`, `attentionBannerText`) used by **C-07**, **C-08**, and **C-25**. `liquidityNeeds` stays undefined pending the Callaway field audit.
- **C-10** reduced to a MoSCoW tag and moved into the Won't block, per the Won't-is-tag-only rule in `output/AGENTS.md`.
- **C-11** / **C-12** / **C-24** now name `GET /api/v1/legal` instead of "middleware configuration".
- §9 Open items gained the `liquidity_needs` API-name entry.

## 1.0.0 — 2026-07-17

Discovery Spec Bundle lock. Behaviour SoT: `02-specify.md`. Overview is context and acceptance demo only.
