# University OS technical guide

[Back to the README](../README.md) · [All links](../LINKS.md)

## Architecture

Reliable automation requires structured inputs. The implementation sequence was a validated dependency graph and solver, document review and persistence, then the responsive client and browser tests. Free-form legal interpretation remains a human task.

```mermaid
flowchart LR
  UI[React and TypeScript] --> API[FastAPI]
  API --> V[Pydantic validation]
  V --> A[Credit and conflict audit]
  V --> S[OR-Tools CP-SAT]
  S --> A
  API --> DB[(SQLite snapshots)]
  API --> ICS[Calendar export]
```

```mermaid
flowchart LR
  PDF[Text PDF] --> Parser[pypdf and row parser]
  Parser --> Rows[Candidates with page and score]
  Parser --> Unknown[Unmatched text]
  Unknown -. explicit opt-in .-> AI[Review questions]
  AI --> Review[Human review]
  Unknown --> Review
  Rows --> Review
  JSON[Plan JSON] --> Review
  Review --> Validation[Check references and reject cycles]
  Validation --> Copy[New scenario]
```

[planner.py](../planner.py) represents prerequisites as directed edges. Each prerequisite must be completed or scheduled strictly earlier. Passed and recognized modules count once. Graduation credit equals all core credits plus one elective quota. Surplus electives cannot replace core work. Requirements shows adjacency lists and audit findings. Set unused electives to Skipped. The solver places every selected unfinished module exactly once across semesters up to 16. It enforces slot conflicts, attempt limits and the semester cap, pins active courses to the current semester and minimizes the final semester, then squared loads plus movement from preferred terms. The three-second search can return a feasible solution without proving optimality. Check proposed changes before saving.

## Document contract and privacy

JSON imports replace the entire working copy in a new scenario. Start with [the example plan](example.json). The year is the starting winter year. The electives field is the required elective ECTS total. Supply the official quota yourself. PDF imports append rows to a copy of the active degree, inheriting its quota. Each extracted line must have eight pipe-separated fields in this order.

    CS999 | Robotik | 6 ECTS | Wahl | CS101 | 3 | 2027-01-10 | 2 09:00-10:00

Use Core/Pflicht or Elective/Wahl. Enter comma-separated prerequisite codes without spaces or a dash for explicitly none. The final three fields are maximum exam attempts, deadline and weekly slot. A dash there means unknown and that constraint is omitted. Review all omissions. Other lines appear as warnings and are excluded. The 90% score denotes a format match, not a measured probability. Seed and manual entries use 100% for direct input. JSON scores are supplied by the importer. Scores do not certify legal accuracy.

The server processes PDFs in memory. Confirmed plans retain source excerpts and filenames in unencrypted SQLite. Use trusted files only. Limits include 5 MB per request, 80 pages, 150 modules and 500 warnings. No analytics or remote model calls by default. To enable optional review questions, set AI_URL to a trusted OpenAI-compatible chat completions endpoint, AI_MODEL and optionally AI_KEY on the server. Checking the import consent box sends up to 4,000 characters of unmatched excerpts to that endpoint. Questions are displayed separately and cannot modify plan data.

## HTTP API

Run the following command from the repository root.

Use JSON bodies matching Plan in the [OpenAPI file](openapi.json), except for PDF bytes. Send the header `X-University: 1` for POST and PUT. For example

    curl -H 'X-University: 1' -H 'Content-Type: application/json' --data-binary @docs/example.json http://127.0.0.1:8000/api/audit

| Method and path | Result |
| --- | --- |
| GET /api/plans | All scenarios with id, plan and revision |
| POST /api/plans | New scenario ID |
| PUT /api/plans/{key}?rev=1 | Next revision, 409 on stale writes |
| POST /api/audit | Earned, missing, elective credits and issues |
| POST /api/optimize | Proposed plan, 409 if infeasible or timed out |
| POST /api/pdf?assist=false | Raw application/pdf to rows, warnings and optional hint |
| POST /api/calendar | text/calendar deadline file |

Missing write header returns 403. Oversized or unspecified body length returns 413. Invalid models or unreadable PDFs return 422. Interactive write requests must also supply the custom header, so use curl for these calls.

## Deployment boundaries

This release is for one trusted local user. Anyone with server access can read and modify all scenarios. Keep it on loopback. A shared deployment needs authentication, per-user storage, retention controls, parser isolation, resource limits and a security review. No OCR, nested elective baskets, semester-specific offerings, automatic deadline changes, partial credit transfers or automatic interpretation of prose. Each module has one recurring slot and one deadline. Calendar export covers deadlines only. Source text, module titles and some technical errors retain their original language. A zero balance is an estimate based on entered rules. Confirm eligibility with the examination office.
