---
title: "Integration — Auth0 (Client IdP)"
---

> ADRs: [ADR-055](/01-constitution/constitution/#adr-055--auth0-is-the-client-identity-provider) · [ADR-007](/01-constitution/constitution/#adr-007--okta-invite-via-middleware) (Superseded in part) · [ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce) · [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time) · [ADR-053](/01-constitution/constitution/#adr-053--the-invite-call-is-synchronous) · [ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile) · [ADR-001](/01-constitution/constitution/#adr-001--middleware-as-the-only-mobile-data-plane) · [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary)  
> Entities: [data-model.md §1 / §13.3](/03-data/data-model/) · Behaviour: [E02 specify](/05-specs/02-users/02-specify/) · Status: [status.md](/04-integrations/status/)

Last updated: August 27, 2026 ([ADR-055](/01-constitution/constitution/#adr-055--auth0-is-the-client-identity-provider) — Auth0 named as the client IdP; renamed from `okta.md`)

---

## 1. Purpose & scope

Purpose: Auth0 is the client identity provider. Advisors invite from Salesforce; middleware provisions Auth0 users and validates mobile OIDC logins.

**No mail originates here or in middleware.** Salesforce sends the invitation and the password-reset message
from its own templates ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce)),
and the provider's own notification templates stay off for the client connection. Middleware's identity
responsibility is provisioning and link minting.

### In scope (this delivery)

- OIDC authorization code + **PKCE** in the React Native app  
- Middleware: create the user and map `idp_subject` ↔ `ClientUser` — **no invitation email**, and no provider-sent activation mail ([ADR-048](/01-constitution/constitution/#adr-048--invitation-and-system-email-delivered-by-salesforce))  
- Middleware mints the opaque invite / reset token and hands Salesforce one finished link ([ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time))  
- **The set-password ticket is minted at redemption, not at invite time.** The provider credential is created when the client clicks — `POST /api/v1/links/redeem` — and lives only for the moments they are using it. Nothing provider-issued is created during `POST /api/v1/invites`, which is what lets A-01 say invitations do not expire  
- JWT validation on every mobile API call  
- Write last-login (and related portal fields) to Salesforce after interactive login  
- MFA **off** for this delivery ([ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile))  

### Out of scope (this delivery)

- Salesforce calling Auth0 directly (invite always SF → middleware → Auth0)  
- Biometric unlock as a product gate ([ADR-031](/01-constitution/constitution/#adr-031--biometric-unlock) Won't)  
- Firm MFA policy changes (may reverse ADR-046 later)  

---

## 2. Ownership

| Party | Owns |
|---|---|
| OnePoint | Auth0 tenant, apps, policies, SSL |
| Neopix | Middleware Auth0 Admin API usage, mobile OIDC client, claim → user mapping |
| Callaway | SF invite actions that call middleware ([E02 SF package](/05-specs/02-users/05-contracts/salesforce/)) |

SOW: [ADR-023](/01-constitution/constitution/#adr-023--neopix-sow-vs-client-integration-boundary).

---

## 3. Trust boundary & credentials

- Mobile: public OIDC client; PKCE; tokens in Keychain / Keystore — never SF or vault secrets.  
- Middleware: Auth0 API token / OAuth client for Users + invites; validates JWT (`iss`, `aud`, `exp`, signature).  
- **SF service bearer** for invite endpoints ≠ Auth0 user tokens.  
- No Orion credentials in the auth path.  

---

## 4. Sequence

```mermaid
sequenceDiagram
    participant Adv as Advisor SF
    participant SF as Salesforce
    participant MW as Middleware
    participant Auth0 as Auth0
    participant App as Mobile

    Adv->>SF: Invite to client portal
    SF->>MW: POST /api/v1/invites (person fields)
    MW->>MW: Mint opaque invite token
    MW->>Auth0: Create user (no mail)
    MW->>MW: Persist idp_subject map
    MW-->>SF: 200 {id, status, idpSubject, appLink}
    SF->>SF: Write fields, merge link, send template
    MW->>MW: Queue the CRM projection (S-01, off the response path)

    App->>MW: POST /api/v1/links/redeem {token}
    MW->>Auth0: Mint set-password ticket now
    MW-->>App: setPasswordUrl
    App->>Auth0: Client sets password

    App->>Auth0: OIDC PKCE login
    App->>MW: Authorization Bearer access/id token
    MW->>MW: Validate JWT + resolve ClientUser
    MW->>SF: Write Last_Mobile_Login__c
    MW-->>App: Scoped /me and domain APIs
```

Two things the diagram is deliberate about. **The provider is called twice and mails nothing either time** —
once to create the user, once to mint a set-password ticket at the moment of the click. And **the invite
response is what Salesforce sends from**: it carries `idpSubject` and `appLink`, so the fields Salesforce needs
at send time are in hand before the action finishes rather than arriving on a later write-back. Middleware's
status write-backs (acceptance, `Last_Mobile_Login__c`, disable / remove) are unchanged.

---

## 5. Sync cadence & `data_as_of`

| Concern | Rule |
|---|---|
| Identity | Near-real-time on invite / login / disable / remove |
| Financial domains | Unrelated — still daily SF sync |
| Session | Short-lived access token; refresh per Auth0 app config |

---

## 6. Claims & role model

| Canonical | Mapping this delivery |
|---|---|
| `ClientUser.idp_subject` | `id_token.sub` (Auth0 user id) |
| Email | `email` claim; PersonEmail at invite time |
| `ClientInvite.idp_invite_ref` | The middleware-owned form — `idp_subject` + invite-sent timestamp. No provider invitation or activation transaction is created at invite time under [ADR-052](/01-constitution/constitution/#adr-052--invitation-link-is-an-opaque-token-exchanged-at-click-time), so there is no provider id to record; the invitation a client holds is the middleware token |
| SF write-back | `Account.Okta_User_Id__c` ← `idp_subject` |

Full field table: [data-model.md §13.3](/03-data/data-model/).

### 6.1 Client vs admin (locked)

| Role | How middleware recognizes it | Provisioning |
|---|---|---|
| Client | Valid JWT whose `sub` maps to a `ClientUser` with portal status `active` (or provisioning wait) | Advisor invite only (**A-01**) — never admin group |
| Admin | Valid JWT whose `sub` is in the OnePoint Auth0 **admin** group **or** custom claim `onepoint_portal_role=admin` (OnePoint names the exact group/claim in tenant setup; middleware config points at that name) | Ops-provisioned Auth0 users (**AD-01**) — not via client invite |

Rules:

- Middleware is the authorization enforcement point after JWT validation.  
- **Impersonation is not an Auth0 token claim.** Admin starts/ends impersonation via middleware APIs (**AD-03**, **AD-04**); audit is middleware-owned.  
- Client app users must not be members of the admin group. Presenting client credentials to admin APIs → access denied.  
- Advisors have **no** mobile IdP login ([ADR-013](/01-constitution/constitution/#adr-013--roles-and-surfaces)).

Client-owned TBD (config values only): exact Auth0 group id / claim attribute string in each environment — behaviour above is locked.

MFA: not required for the **client** Auth0 app this delivery ([ADR-046](/01-constitution/constitution/#adr-046--mfa-off-for-this-delivery-client-mobile)). `mfa_enrolled` may be read for future use; it does **not** gate login this delivery. Unexpected MFA challenge → configuration failure (no app MFA UX).
---

## 7. Failure modes

| Failure | Behaviour |
|---|---|
| Invite API fails | SF shows error; status `failed`; advisor may resend. The call is synchronous, so the advisor sees it — and nothing was sent, because Salesforce sends only after a `200` with a link |
| Set-password ticket cannot be minted at redemption | Provider outage, not a bad token: the route's `400 link_invalid` is reserved for tokens, so this surfaces as a `500`. The middleware token is **not** consumed — nothing is stamped until the ticket exists — so the same link works once the provider recovers, and the client is not told to ask for a new invitation |
| User already exists | Idempotent map or clear error per E02 specify |
| Invalid / expired JWT | `401`; app re-auth |
| Disabled / removed portal | Block API; clear UX per E02 |
| Last-login write-back fails | Login OK; retry; ops log |

---

## 8. Environments

| Env | Auth0 | Notes |
|---|---|---|
| `dev` | Dev tenant or mock IdP | Fixtures for CI |
| `staging` | Non-prod Auth0 app | Matches SF sandbox invites |
| `prod` | Prod tenant | Store review + security sign-off |

---

## 9. Done checklist

- [ ] Auth0 non-prod tenant + OIDC app (PKCE) provisioned  
- [ ] Middleware service credentials for Users management  
- [ ] `POST /invites` creates the user and answers `200` with `idpSubject` and `appLink` — **no mail sent by middleware or by the provider**  
- [ ] Provider-side activation / welcome / reset notifications confirmed **off** for the client connection — one enabled template sends a second, competing message with a link nobody can revoke  
- [ ] `POST /links/redeem` mints a fresh set-password ticket at click time and returns it  
- [ ] Mobile login → JWT validation → `/me`  
- [ ] Disable / remove / reset-password paths per E02  
- [ ] MFA off confirmed with OnePoint security  
- [ ] Admin Auth0 group / `onepoint_portal_role` claim configured; middleware config points at it  
- [ ] Impersonation start/end + audit verified ([architecture §9.4](/02-architecture/architecture/#94-sessions--impersonation))  

---

## 10. Pack consumers

| Pack | Contract / notes |
|---|---|
| [E02 Users](/05-specs/02-users/01-overview/) | Behaviour + OpenAPI + [SF invite package](/05-specs/02-users/05-contracts/salesforce/) |

This file is the **global Auth0 contract** (no separate pack file).
