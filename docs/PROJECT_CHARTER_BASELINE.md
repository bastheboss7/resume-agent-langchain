# Baseline Project Charter: Resume Agent Delivery Model

**Version:** 1.0.0  
**Status:** Baseline Reference  
**Date:** 2026-03-15  
**Purpose:** Future delivery baseline for this project and similar implementations

---

## 1. Intent

This charter defines the minimum delivery model for implementing the Resume Agent in a way that keeps architecture, sprint execution, and UI delivery aligned.

It exists to prevent a repeat of the earlier gap where architectural intent described LangChain orchestration, but sprint execution did not explicitly require or verify it in code.

---

## 2. Product Goal

Build a resume search application that improves candidate relevance through:

- Hybrid retrieval: BM25 + vector search
- AI-assisted reranking
- Graceful degradation when external dependencies fail
- Reviewable UI flows for business validation

The implementation must stay traceable to the architecture baseline in [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md).

---

## 3. Delivery Principles

### 3.1 Architecture Is a Build Contract
- `Architecture.md` is not aspirational documentation.
- `Architecture.md` is a blueprint for implementing new projects and future iterations.
- Any architecture claim that appears as current-state must map to real code, real dependencies, and real folder structure before it can influence active delivery status.
- If an architecture item is planned but not yet built, it must be labeled explicitly as `target-state` or `future-state`.

### 3.1.1 Code-First Verification Rule
- Copilot, reviewers, and sprint owners must verify implementation presence in the repository before accepting any architecture statement as delivered.
- Documentation text alone is never sufficient evidence of implementation.
- Required evidence includes code modules, dependency declarations, routes, runtime behavior, and tests where applicable.

### 3.2 Sprint Scope Must Be Verifiable
- Every sprint must define deliverables in implementation terms, not only design terms.
- Deliverables must be testable through code, runtime behavior, and file/dependency presence where applicable.

### 3.3 UI Is a Product Deliverable
- UI work cannot be treated as optional polish.
- If the sprint plan says UI is part of a sprint, the UI must be implemented, wired, and validated in that sprint.

### 3.4 Architecture-to-Code Parity Is Mandatory
- Architecture claims must be checked at sprint review.
- No sprint can be considered complete if a major architectural commitment is absent from implementation.

---

## 4. Non-Negotiable Guardrails

- Maintain 5-part ownership boundaries: API, Orchestration, Retrieval, Provider Adapters, Governance.
- Keep `X-Request-ID` response/header and structured log correlation invariant across all endpoints.
- Preserve deterministic fallback metadata contracts:
  - `degraded`
  - `fallbacks`
  - `componentStatus`
- Keep provider integrations behind abstractions for deterministic testing.
- Keep transport, auth, and middleware concerns outside orchestration logic.
- Keep repository query composition separate from orchestration composition.

### LangChain-Specific Guardrail
- If LangChain is declared in the architecture baseline, the codebase must include actual LangChain dependencies and orchestration primitives in the sprint where that claim becomes current-state.
- If LangChain is intended but not yet implemented, the charter and architecture must say so explicitly.

---

## 5. Required Inputs Before Sprint Start

Before Sprint 1 starts, the following documents must exist and be internally consistent:

- [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md)
- Sprint baseline charter (this document)
- Relevant ADRs under [docs/adr/](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/adr)
- Sprint 3 UI design reference in [docs/UI_DESIGN_SPRINT3.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/UI_DESIGN_SPRINT3.md)

If these documents disagree, the disagreement must be resolved before implementation proceeds.

---

## 6. Three-Sprint Delivery Model

## 6.1 Sprint 1: Foundation and Governance

### Objective
Establish the runtime shell, observability baseline, and implementation skeleton for all later phases.

### Required Deliverables
- Project scaffold and runtime bootstrap
- Versioned API entrypoint under `/v1`
- Global request correlation middleware
- Structured logging contract
- Centralized error contract
- `GET /v1/health`

### Explicit Out of Scope
- Retrieval logic
- Reranking logic
- UI implementation

### Definition of Done
- Core server boots locally
- `GET /v1/health` is implemented and tested
- `X-Request-ID` is present and traceable in logs
- Deterministic tests for routing, correlation, and errors are green
- Architecture claims for Sprint 1 map to actual folders, files, and behavior

---

## 6.2 Sprint 2: Retrieval and Search Building Blocks

### Objective
Add embedding and retrieval capabilities while preserving the observability and contract standards established in Sprint 1.

### Required Deliverables
- Embedding provider abstraction
- Retrieval repository contracts for BM25 and vector search
- `POST /v1/embeddings`
- `POST /v1/search/vector`
- `POST /v1/search/bm25`
- `GET /v1/health/db`

### Explicit Out of Scope
- End-to-end reranking orchestration
- Final review UI

### Definition of Done
- Retrieval endpoints are implemented and deterministic tests are green
- Fallback-safe repository and provider abstractions exist
- Manual-equivalent smoke flow for embeddings and retrieval passes
- Live credential-gated validation path exists where required
- Architecture claims for Sprint 2 map to actual code and dependency usage

---

## 6.3 Sprint 3: Intelligence, Orchestration, and Review UI

### Objective
Deliver the full search flow, fallback behavior, and the review UI required for business validation.

### Required Deliverables
- Hybrid retrieval orchestration
- RRF fusion
- Rerank orchestration
- Graceful degradation behavior
- `POST /v1/search/hybrid`
- `POST /v1/search/rerank`
- `POST /v1/search`
- Single-page review UI implemented and wired to the backend

### UI Requirement
Sprint 3 must include the UI implementation defined in [docs/UI_DESIGN_SPRINT3.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/UI_DESIGN_SPRINT3.md).

The delivered UI must implement, not merely reference, the following:

- Scenario Selector
- Input Panel
- Result Panel
- Resilience Panel
- Evidence Panel

### Mandatory Sprint 3 Scenarios
- Top-fit shortlist
- Skill synonym recall
- Fallback resilience

### Definition of Done
- Full-search endpoints are implemented and deterministic tests are green
- Fallback metadata is visible and stable in API responses and UI
- Sprint 3 UI is implemented in code and accessible through the running application
- UI matches the structure and intent of the design references in the workspace
- UI manual smoke scenarios are executed and evidence is captured
- Architecture claims for Sprint 3 map to actual code, dependencies, and runtime behavior

---

## 7. Architecture-to-Code Parity Gate

This is a mandatory review gate for every sprint.

For each architecture claim marked as current-state, the reviewer must verify:

1. The dependency exists in `package.json` if the architecture names a framework or library.
2. The referenced implementation path exists if the architecture names a folder or module.
3. The runtime behavior exists if the architecture names a flow, endpoint, or integration.
4. Tests cover the contract if the architecture names a fallback, invariant, or governance rule.

### Examples
- If the architecture says LangChain is orchestrating the backend, LangChain packages must exist in `package.json` and orchestration code must exist in source.
- If the architecture says Sprint 3 includes a UI, a running UI must exist in the application and be part of sign-off.
- If the architecture says an endpoint exists, the route must exist in code.

No sprint closes without this review.

---

## 8. UI Delivery Guardrail

UI implementation must not slip out of the sprint where it is planned.

### Mandatory Rule
- If a design document exists in the workspace for a sprint-scoped UI, the corresponding UI must be implemented in the same sprint unless the sprint plan is formally changed.

### Required Evidence for UI Completion
- Running UI route
- Wired backend integration
- Manual smoke execution against real scenarios
- Screenshot evidence or equivalent artifact
- Reviewer notes/sign-off

---

## 9. Quality Gates

### Deterministic Gate
- `npm run typecheck`
- `npm test`
- `npm run test:coverage`
- `npm run test:report`

### Live Gate
- Run only when explicitly enabled and credentials are available
- Must remain separate from deterministic CI

### Coverage Baseline
- Branches >= 80%
- Functions >= 85%
- Lines >= 90%
- Statements >= 90%

---

## 10. Retro Lesson Captured in Baseline

The team previously missed a mismatch between architectural intent and sprint delivery.

This baseline prevents recurrence by requiring:

- explicit sprint ownership of architectural commitments
- explicit Sprint 3 UI implementation and validation
- explicit architecture-to-code parity review before sprint closure

---

## 11. Future LangChain Adoption Rule

If LangChain is intended for this project, it must be introduced as an explicit implementation milestone.

That future milestone must define:

- target sprint or phase
- dependency changes
- source folder/module ownership
- runtime contract impact
- deterministic and integration test expectations
- architecture document updates

Until those criteria are met, the project must not describe LangChain as current-state implementation.

---

## 12. Baseline Usage

Use this document as the starting point for future planning.

When preparing a new execution charter:

- copy this baseline
- specialize sprint details for the new release
- keep the parity gate intact
- keep Sprint 3 UI implementation explicit if design documents exist
- reconcile all statements with [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md) before kickoff
