# Exam Corrector

**Exam Corrector** is a responsive teacher workspace for configuring an assessment, organizing answer sheets, running an assisted evaluation sequence, and reviewing batch results. The current release is a **reliable, persistent prototype**: it stores selected question papers and answer-sheet files server-side, preserves active workflow metadata in the database, and provides deterministic, strictness-aware evaluation feedback for teacher review.

> Assessment signals are **non-final**. Teachers must verify all scores and feedback against the original answer sheets and their institutional marking standards before releasing marks.

## Status

The earlier repository was reset and rebuilt as a full-stack TypeScript application. The original feature concept—question-paper intake, student queueing, staged AI-style evaluation, and results review—has been recovered and implemented as an incremental prototype. The recovered source scope is retained in [`feature-spec.md`](feature-spec.md).

| Area | Current implementation |
| --- | --- |
| Teacher access | Simulated sign-in stored locally in the browser; protected client routes and sign-out are provided. |
| Workflow state | A private workspace ID and matching access key identify the active prototype workspace. |
| File persistence | Selected question papers and answer sheets are uploaded to managed server-side object storage; the database retains only metadata and storage references. |
| Evaluation settings | **Easy**, **Medium**, and **Strict** are the exact supported settings. |
| Evaluation result | Deterministic score and feedback fallback is implemented. Schema-constrained LLM review is wired on the server when both answer text and marking criteria are available. |
| Results review | Batch metrics, individual expandable feedback, and safe prototype notices for download/share actions are provided. |

## Product Flow

```mermaid
flowchart LR
    A[Simulated teacher sign-in] --> B[Question paper + subject]
    B --> C[Easy / Medium / Strict]
    C --> D[Student queue]
    D --> E[Store one answer sheet per student]
    E --> F{Queue ready?}
    F -- No --> D
    F -- Yes --> G[OCR → analysis → score stages]
    G --> H[Teacher results review]
    H --> I[Start new evaluation]
```

Evaluation is gated. The application enables an assessment only when a subject, a stored question paper, at least one student, and one stored answer sheet for every queued student are present.

## Key Capabilities

### Simulated teacher workspace

The sign-in screen intentionally uses a browser-local simulated session. A teacher name and institutional-email format are collected only to label the prototype workspace. The local session contains a generated workflow ID and access key, which the server verifies for all workflow operations. Signing out removes this local session from the browser.

### Paper setup

Teachers can select a PDF, JPG, PNG, or WEBP question paper up to 5 MB, supply a subject, paste optional marking criteria, and choose one of the three strictness settings. The selected file is uploaded through the server to managed object storage; it is not retained as browser-only state.

### Student intake

The queue supports adding and removing students, selecting an answer-sheet file for each student, and visual readiness indicators. The camera control is deliberately labelled as a **prototype-only interaction**. File selection uploads the answer sheet to server-side storage and marks the student ready. A student queue does not unlock evaluation until every listed student is ready.

### Staged evaluation and structured review

The evaluation screen models three visible stages: **OCR/source preparation**, **answer analysis**, and **score/feedback generation**. In this release, the visual OCR stage represents workflow progress only; automatic handwritten-text extraction is not yet implemented.

The server has an LLM integration for structured evaluations. It requests strict JSON containing a 0–100 score, two to five feedback points, a teacher review note, and a confidence value. It is invoked only when the service receives both usable extracted answer content and marking criteria. Until real extraction is added, normal prototype runs use reproducible deterministic results. If the structured review call fails, the server safely uses a deterministic fallback and labels that outcome accordingly.

### Results review

The results workspace calculates average score, pass percentage using a 40% threshold, and queue total from persisted result data. Each student expands independently to show only their own review observations and teacher note. Download and share buttons show transparent prototype notices; they do not export files or send information.

## Architecture

| Layer | Responsibility |
| --- | --- |
| `client/` | Responsive React 19 teacher workspace, local simulated session, typed RPC hooks, accessibility-minded controls, and mathematical-blueprint visual system. |
| `server/routers.ts` | Typed tRPC procedures for workspace lifecycle, config updates, student queue mutations, files, evaluation, and reset. |
| `server/evaluation.ts` | Readiness gating, deterministic strictness-aware scoring, JSON-schema LLM request, validation, and fallback behavior. |
| `server/storage.ts` | Managed object-storage helper for server-side file persistence. |
| `drizzle/schema.ts` | Persisted workflow, student, file, feedback, and evaluation-run records. |
| `drizzle/*.sql` | Generated SQL migrations applied to the project database. |

## Data Model

The database stores `examWorkflows`, `examStudents`, `examFiles`, `evaluationFeedback`, and `evaluationRuns`. File bytes live in managed object storage. File records keep the workflow/student association, object key, storage URL, original name, MIME type, and byte size. Evaluation feedback is persisted as individually scoped observation and teacher-note records rather than a shared, opaque batch note.

## Local Development

### Prerequisites

Install Node.js 22 or later and pnpm. The hosted development environment injects database, storage, and LLM credentials automatically. Do not create or commit a `.env` file containing those credentials.

### Install and run

```bash
pnpm install
pnpm dev
```

### Validate the project

```bash
pnpm test
pnpm check
pnpm build
```

The test suite verifies readiness gating, deterministic strictness behavior, structured-response validation, fallback behavior, and batch-summary calculation.

## Database Changes

Schema changes are defined in `drizzle/schema.ts`. Generate a migration and review the resulting SQL before applying it to an environment.

```bash
pnpm drizzle-kit generate
```

The initial prototype migrations create the persistent workflow and then add structured feedback plus workspace access keys. They contain no destructive drops.

## Prototype Limits

This application is intentionally scoped as an assessment-workflow prototype. It is not a production grading system and should not be used as the sole decision-maker for high-stakes academic outcomes.

| Not implemented in the current release | Current behavior |
| --- | --- |
| Real institutional sign-in | A simulated local teacher session controls client access. |
| Live camera capture | A labelled prototype control explains that a selected answer-sheet file is required. |
| OCR or handwriting extraction | Files are stored; the evaluation screen visualizes the intended OCR stage but does not parse handwriting. |
| Automatic answer content | LLM review remains available server-side for future extracted text, while current runs are deterministic. |
| PDF export or sending results | UI controls provide notices only and never transmit results. |
| Formal rubric authoring and teacher overrides | Teachers can paste concise marking criteria; a dedicated rubric editor and mark-adjustment audit log are future work. |

## Privacy and Safety Notes

The application stores selected assessment files outside the browser in managed object storage and stores their metadata in the database. The simulated-session model is appropriate only for a controlled prototype; a production version requires real authentication, authorization, access logging, institutional retention policies, and review of applicable student-data requirements. Never enter real student data into an environment that has not been approved by your institution.

## Design System

The interface follows a technical mathematical-blueprint aesthetic: a white grid canvas, restrained formula marks and geometric traces, massive black display type, monospaced engineering labels, pastel cyan and pink wireframe accents, and clear scientific hierarchy. The layout becomes a compact mobile header on smaller screens while preserving the complete workflow structure.

## Repository Layout

```text
client/
  src/components/       Shared visual components and loading states
  src/contexts/         Simulated local teacher session
  src/lib/              Typed workflow, upload, and result utilities
  src/pages/            Sign-in, dashboard, setup, queue, evaluate, results
drizzle/                Database schema and generated migrations
server/
  evaluation.ts         Evaluation rules and structured LLM integration
  routers.ts            tRPC API procedures
  storage.ts            Server-side managed object storage helper
feature-spec.md         Recovered original scope and rebuild specification
todo.md                 Incremental implementation tracker
```

## Incremental Delivery

The rebuild was organized as discrete feature commits: persistent core services, application shell, dashboard/setup, answer-sheet intake, staged evaluation, and results review. See the repository commit history for the per-feature sequence. Before every commit, the repository is scanned to prevent access tokens or credential-like values from being added.

## Contributing

Please discuss scope changes through an Issue before submitting a major Pull Request. Contributions should preserve the strictness labels, maintain honest prototype disclosures, include focused tests, avoid committing credentials, and retain teacher review as the final authority for results.

## License

This project is released under the [MIT License](LICENSE).
