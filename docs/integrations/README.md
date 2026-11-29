# Integration references

Notes on private K-12 school systems that shule may connect to. Each file marks facts as **(verified)** from docs or **(to verify)**.

| System | Role | Main route | File |
|---|---|---|---|
| Canvas | LMS | REST/GraphQL, LTI 1.3, OneRoster SIS sync, Live Events, DAP | [canvas.md](canvas.md) |
| Google Classroom | LMS | Classroom REST API, official MCP server, add-ons | [google-classroom.md](google-classroom.md) |
| FACTS | SIS, tuition, enrollment | OneRoster API (credentials gated) | [facts.md](facts.md) |
| Veracross | SIS (all-in-one) | Open API v3 with OAuth scopes, OneRoster (API Plus) | [veracross.md](veracross.md) |

**Common thread:** OneRoster is the shared language across all four. One OneRoster client in `services/worker` covers rostering for most schools.
