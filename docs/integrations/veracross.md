# Veracross: integration reference

Reference for shule builds that touch Veracross, an all-in-one private-school SIS. Its admin UI is called **Axiom**. Compiled 2026-11-29 from Veracross pages and partner setup guides. Facts marked **(verified)** were read from sources. Facts marked **(to verify)** need confirmation against the official docs at `https://api-docs.veracross.com/docs`, which weren't fetched.

---

## 1. Ways in

| Route | Notes |
|---|---|
| **Veracross Open API (v3)** | OAuth2 client credentials with per-endpoint scopes. Veracross markets it as two-way sync, with schools and vendors able to request new endpoints. |
| **Legacy API (v2)** | Username and password issued by Veracross support on request. Partners like SchoolCal still use it for some data. |
| **API Plus for Academics (OneRoster)** | Veracross's OneRoster interface. Credentials live under Identity & Access Management → OAuth Application, and the token URL is `https://accounts.veracross.com/{school}/oauth/token`. |
| **Partner Portal** | Where vendors sign agreements, view scopes, find docs, and get their OAuth credentials |

## 2. Setup flow (verified)
1. In Axiom, the school creates an **Integration Partner** record, then clicks **Start Integration** to generate an OAuth Application record.
2. They click **Add OAuth Application**, which generates a client ID and secret. The vendor retrieves the credentials through the Partner Portal.
3. They enable **scopes** on the application. Scopes decide exactly which endpoints the vendor can reach.
4. Admin permissions: the user needs the **OAuth_App_Admin** security role, or one of System Admin, IT Admin, API Admin, or Integration Manager.

## 3. Scopes (verified examples)
- Scope format is `domain.resource:action`, for example `academics.class_attendance_statuses:list`, `boarding.dorms:list`, `events.group_events:list`, and `sso`.
- A missing scope produces an error: *"Unauthorized: You do not have access to this route."* **Only the school's Veracross admin can enable scopes.**
- Admission applications and checklists are exposed, so admissions workflows are reachable.

## 4. API mechanics (to verify)
- Base URL: `https://api.veracross.com/{school}/v3/...` (a third-party page shows `/api/v3/persons`; check which form is right)
- Pagination: `X-Page-Number` / `X-Page-Size` headers, max 1000 (seen in a client library)
- Revisions: `X-API-Revision` and `X-API-Value-Lists` headers
- Rate limiting: the API returns remaining requests and a reset time (the community Python lib `veracross-api3` handles rate limits and pagination automatically). Exact limits are unknown.
- Webhooks: mostly polling, with "limited event callbacks" per a third party

## 5. Build patterns for shule
1. **Minimal read-only scope list per engagement.** Hand the school's admin an exact list during onboarding, since a missing scope fails at runtime.
2. **Admissions process audits:** admission application and checklist endpoints let shule measure cycle time (inquiry → application → decision → enrollment). That's a natural LSS audit.
3. **Shared OneRoster client:** use API Plus for Academics for rostering and the v3 API for everything else.
