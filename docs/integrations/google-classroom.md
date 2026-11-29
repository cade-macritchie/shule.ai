# Google Classroom: integration reference

Reference for shule builds that touch Google Classroom. Compiled 2026-11-29 from developers.google.com and Google for Education help pages. Facts marked **(verified)** were read from the docs. Facts marked **(to verify)** are general knowledge to check before a build depends on them.

Google doesn't publish an llms.txt for Classroom. The reference is at `https://developers.google.com/workspace/classroom/reference/rest`, and a machine-readable discovery document is served from the same service.

---

## 1. Ways in

| Route | Use it for |
|---|---|
| **Classroom REST API** (`https://classroom.googleapis.com`, v1) | Courses, rosters, guardians, coursework, submissions, topics, announcements |
| **Classroom MCP server** (`https://classroommcp.googleapis.com/mcp/v1`) | Google's own MCP server for building LLM apps on Classroom. It has to be configured before use. **Directly relevant to shule's agents.** |
| **Add-ons** | Embedding iframe content or graded activities as attachments on stream items. This is Classroom's equivalent of LTI. |
| **Apps Script** (Classroom advanced service) | Small scripts with little overhead. Uses the same objects and methods as the public API. |
| **GAM** (command line) | One-off admin changes |
| **BigQuery Data Transfer Service** | High-volume reporting on Classroom activity |
| **Admin console / Reports API** | Investigating user activity |
| **OneRoster (SIS)** | Google's recommended path for syncing or importing SIS data into Classroom, alongside creating resources through the API |

## 2. Verified details

- **Availability:** Classroom is available only to domains that subscribe to Google Workspace for Education. Developers can create a Workspace for Education test domain so real users aren't affected.
- **Auth:** OAuth. Developers must agree to the Classroom API Terms of Service, and apps can't use Classroom data for advertising. Domain admins control how data is shared, and teachers and students can authorize third-party apps themselves.
- **Resources:**
  - Courses, with server-assigned IDs
  - Aliases: alternate course IDs, either domain-scoped (only domain admins can create these) or tied to a developer project
  - Students and teachers, set per course
  - Invitations
  - User profiles and guardians
  - CourseWork and StudentSubmissions
  - CourseWorkMaterials
  - Announcements
  - Topics
  - AddOnAttachments
  - **Registrations:** subscriptions that send your app notifications when data such as a roster changes
- **Write limits:** developers can finalize grades only for submissions on assignments they created. Add-on developers can modify stream items that carry their attachments, and can turn in, reclaim, or return those submissions. Copied items get new IDs.
- **Newer features:** grading-period endpoints, the Rubrics API (public preview from Nov 2023), and add-ons (generally available June 2024). See the changelog: `/workspace/classroom/reference/changelog`.

## 3. To verify

- **Push notifications:** (to verify) delivered through Cloud Pub/Sub, with feed types for course roster changes and coursework changes, and registrations that expire after about 7 days and need renewal. See `/workspace/classroom/guides/push-notifications`.
- **Domain-wide delegation:** (to verify) needed to act as a service account across a whole school domain.
- **Scopes:** (to verify) e.g. `classroom.courses.readonly`, `classroom.rosters.readonly`, `classroom.coursework.students`. See `/workspace/classroom/guides/auth`.
- **Add-on licensing:** (to verify) add-on use in Classroom requires a paid Workspace for Education tier (Teaching & Learning or Plus).

## 4. Build patterns for shule

1. **Process interviews grounded in roster data:** a read-only OAuth app (courses, rosters) shows the real class structure before an interview with a teacher or registrar.
2. **Agent access through the official MCP server**, so you don't have to hand-build API wrappers.
3. **Training delivery:** post explainer videos and handbooks as CourseWorkMaterials, or as an add-on attachment in a staff "course".
4. **SIS ↔ Classroom seam audit:** many private schools pair Blackbaud, FACTS, or Veracross with Classroom. Measure roster-sync lag and errors (via OneRoster or the SIS's Classroom connector) as an LSS metric.
