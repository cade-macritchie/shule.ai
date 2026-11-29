# Canvas LMS: integration reference

Reference for planning shule builds that touch Canvas (Instructure). Compiled 2026-11-29 from Instructure's developer portal (`https://developerdocs.instructure.com/llms.txt`) and Canvas Community docs.

**How to use this file:** the doc index below lists Markdown pages (`.md`) that an agent can fetch directly. Facts marked **(verified)** were read from the docs. Facts marked **(to verify)** are general knowledge and need a check against the linked page before a build depends on them.

---

## 1. The five ways in

| Route | Use it for | Who sets it up |
|---|---|---|
| **REST API** | Reading and writing courses, users, enrollments, assignments, submissions, and files | A root admin issues a developer key, and users authorize it through OAuth2 |
| **GraphQL API** | The same data with fewer round trips. New features land here first, but it doesn't cover the full REST surface | Same as REST |
| **LTI 1.3 / Advantage** | Showing a tool *inside* Canvas: course nav, assignment launch, deep linking, grade passback | A root admin installs an LTI developer key by client ID |
| **SIS sync** | Nightly rostering in, grade passback out: OneRoster 1.1, Clever, CSV over SFTP, or the SIS Imports API | Usually the SIS vendor plus the Instructure SIS team |
| **Live Events and DAP** | Event-driven automation (Live Events) and bulk analytics or warehouse sync (Data Access Platform, the successor to Canvas Data 2) | A Canvas admin |

---

## 2. Verified details

### Developer keys and OAuth2 (verified)
- A developer key is an OAuth2 client ID and secret pair. A key is either **scoped** or **unscoped**.
- **Account keys** are created by a root admin (or by Instructure). They work only in that account and its sub-accounts.
- **Global keys** are created only by Instructure. They work in any account whose root admin turns them on. This is the path for a multi-school vendor product.
- Scope format: `url:<HTTP Verb>|<Endpoint Path>`. A request for a scope the key hasn't granted returns `401`. If the key isn't enabled for the account, authorize returns `unauthorized_client`.
- Removing a scope invalidates every token issued from that key. Switching a key from unscoped to scoped also invalidates existing tokens.
- With scoped tokens, `include[]` params are ignored unless the account turns on "Allow Include Parameters."
- Scope lists are capped by an 8000-character header limit, which works out to about 110 scopes per token. Split larger sets across tokens.
- **Build implication:** agree on the exact scope list with each school's root admin before install, and handle `401` / `unauthorized_client` by re-authorizing.

### Rate limiting (verified)
- Canvas uses a dynamic quota. Each request deducts a cost, roughly proportional to its processing time, and the quota refills over time.
- Concurrent requests take a temporary pre-flight penalty, which is credited back when they finish.
- Headers: `X-Request-Cost` comes on every response. `X-Rate-Limit-Remaining` appears once throttling applies.
- A throttled request returns **429**: back off and retry.
- Each OAuth user token gets its own quota.
- **Build implication:** one request at a time per token, back off on 429, and prefer per-user tokens over a single admin token for heavy jobs.

### SIS integration (verified)
- Supported SIS integrations are bi-directional: rosters (users, courses, enrollments) flow SIS → Canvas on a schedule, and grades flow Canvas → SIS through grade passback.
- OneRoster 1.1: the SIS is the data provider and Instructure is the consumer. Sync runs nightly.
- **Blackbaud SIS ↔ Canvas** is live through OneRoster roster sync (confirmed by Blackbaud staff on their community forum).
- Clever: populates accounts, terms, courses, sections, and users.
- CSV Gateway (SFTP): automated CSV import for an SIS that has no direct API connection.
- SIS Imports API: bulk CSV or zip upload. **Diffing mode** compares the upload to the last import with the same data-set ID and applies only the changes; anything omitted gets marked deleted.
- Live Events emits `sis_batch_created` / `sis_batch_updated` when an import's status changes.

### Data Access Platform (DAP) (partly verified)
- DAP is Instructure's central analytics data store. It offers a Query API, the **DAP CLI** (imports into a local database), and a **Python client library**.
- (to verify) Snapshot vs. incremental queries, authentication (likely client ID and secret from Instructure Identity), and data freshness are covered on the Query API, CLI, and Datasets pages listed below.

### Not yet read (to verify)
- **LTI placements:** the full list (course_navigation, assignment_selection, editor_button, link_selection, homework_submission, account_navigation, global_navigation, and others). See `placements.md`.
- **Live Events delivery:** (to verify) AWS SQS or HTTPS webhook, in Canvas or Caliper 1.1 format, configured by an admin in the Data Services UI.
- **LTI Platform Notification Service (PNS):** push notices to a tool. See `file.pns.md`.
- **OAuth token lifetimes and refresh:** (to verify) access tokens last about 1 hour and refresh tokens are long-lived. See `file.oauth.md`.

---

## 3. Doc index (fetch these `.md` URLs)

Base: `https://developerdocs.instructure.com/services/canvas`

- **Basics:** `/basics.md` · GraphQL `/basics/file.graphql.md` · Changelog `/basics/file.changelog.md` · SIS IDs `/basics/file.object_ids.md` · Pagination `/basics/file.pagination.md` · Throttling `/basics/file.throttling.md` · File uploads `/basics/file.file_uploads.md` · Masquerading `/basics/file.masquerading.md`
- **OAuth2:** `/oauth2/file.oauth.md` · Endpoints `/oauth2/file.oauth_endpoints.md` · Developer keys `/oauth2/file.developer_keys.md` · Scopes `/oauth2/file.scopes.md`
- **REST resources:** `/resources/<name>.md` (e.g. `courses`, `users`, `enrollments`, `assignments`, `submissions`, `sis_imports`, `sis_integration`, `graph_ql`, `lti_registrations`)
- **OpenAPI specs:** `/openapi-reference/openapi_<name>.md`
- **SIS:** `/sis/file.sis_csv.md`
- **LTI:** intro `/external-tools/lti/file.tools_intro.md` · registration `/external-tools/lti/file.registration.md` · launch `/external-tools/lti/file.lti_launch_overview.md` · config `/external-tools/lti/file.lti_dev_key_config.md` · deep linking `/external-tools/lti/file.content_item.md` · grading `/external-tools/lti/file.assignment_tools.md` · provisioning `/external-tools/lti/file.provisioning.md` · PNS `/external-tools/lti/file.pns.md` · placements `/external-tools/lti/placements.md` · 1.1→1.3 migration `/external-tools/lti/file.lti_1_1_to_1_3_migration.md`
- **Live Events:** setup `/data-services/live-events/overview/file.data_service_setup.md` · formats `/data-services/live-events/event-format.md` · Caliper `/data-services/live-events/event-format/caliper-ims-1.1.md`
- **Permissions:** `/permissions/file.permissions.md`
- **Outcomes / Groups CSV:** `/outcomes/file.outcomes_csv.md` · `/group-categories/file.group_category_csv.md`
- **DAP** (base `https://developerdocs.instructure.com/services/dap`): `.md` · Query API `/query-api.md` · Auth `/query-api/oauth_login.md` · Datasets `/dataset.md` · Limits `/limits-policies.md` · CLI `/dap-cli-readme.md` · Python lib `/lib-index.md`

---

## 4. Build patterns for shule clients (private K-12)

Where Canvas could plug into the interview → ops docs → LSS audit → video pipeline:

1. **Ops docs from real configuration.** Use a read-only scoped key (courses, users, enrollments, sis_imports) to pull a school's actual setup, such as terms, sub-accounts, and SIS import history. Interview answers ("we enroll late adds manually") can then be checked against the data.
2. **LSS audit inputs.** SIS import errors (`/resources/sis_import_errors.md`), import timing, and grade-passback lag are measurable defects and cycle times you can feed into the DPMO and PCE metrics.
3. **Deliver training inside Canvas.** Use an LTI 1.3 tool with `course_navigation` or `link_selection` to embed explainer videos and handbooks where staff already work. Or skip LTI and publish them as Canvas pages and modules through the REST API.
4. **Event-driven follow-ups.** Live Events (e.g. `sis_batch_updated`) can trigger worker jobs such as "import failed → notify the registrar → link the runbook".
5. **Stack mapping.** The common private K-12 pairing is Blackbaud (SIS, enrollment, billing, Raiser's Edge) plus Canvas over OneRoster, with Veracross or FACTS as the alternative SIS. Rostering problems live at that seam, so it's a good first interview target.

**Default for a first build:** a per-school account developer key (root admin creates it) with a minimal read-only scope set. A global key or LTI only makes sense once shule serves several schools.
