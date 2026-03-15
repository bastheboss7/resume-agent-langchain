# Unified Project Charter: Resume Agent Fresh Implementation Cycle

**Version:** 3.0.0  
**Status:** Sprint 3 Completed  
**Date:** 2026-03-15  
**Orchestrator:** Baskar Padmanaban

---

## 1. Intent

This charter governs a fresh implementation cycle for the Resume Agent.

It is based on the baseline documents in [docs/PROJECT_CHARTER_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/PROJECT_CHARTER_BASELINE.md) and [docs/CONTEXT_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/CONTEXT_BASELINE.md).

The earlier implementation is reference material only. Sprint status in this charter is determined by code verification for the current cycle, not by historical work.

---

## 2. Product Goal

Build a resume search application that delivers:

- Hybrid retrieval using BM25 and vector search
- AI-assisted reranking
- Graceful degradation when provider or dependency failures occur
- A Sprint 3 review UI for business validation and sign-off

The implementation must remain aligned to [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md), but architecture text alone is not proof of implementation.

---

## 3. Architecture and Verification Rules

- Maintain 5-part ownership boundaries: API, Orchestration, Retrieval, Provider Adapters, Governance.
- Treat [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md) as a blueprint for implementation, not evidence of current repository state.
- Copilot and reviewers must verify implementation in code, dependencies, routes, runtime behavior, and tests before marking any capability as delivered.
- No sprint closes without architecture-to-code parity review.

### LangChain Rule
- LangChain is intended for this project.
- LangChain must be implemented only as an explicit sprint deliverable, not assumed from design language.
- Until implemented, LangChain remains target-state.
- When implemented, LangChain is limited to orchestration concerns only.

---

## 4. Fresh Three-Sprint Plan

| Sprint | Name | Objective | Delivery Status |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | **Foundation and Governance** | runtime shell, routing, request correlation, logging, errors, health | **Completed** |
| **Sprint 2** | **Retrieval and Search Building Blocks** | embeddings, BM25, vector retrieval, DB health, repository/provider contracts | **Completed** |
| **Sprint 3** | **LangChain Orchestration and Review UI** | LangChain orchestration, rerank/fallback flow, full search, UI implementation | **Completed** |

---

## 5. Sprint 1: Foundation and Governance

### Objective
Establish the runtime foundation and governance model required for later retrieval and orchestration work.

### Required Deliverables
- Project scaffold and runtime bootstrap
- Versioned API entrypoint under `/v1`
- Global request correlation middleware
- Structured logging contract
- Centralized error contract
- `GET /v1/health`

### Explicit Out of Scope
- Retrieval endpoints
- Rerank endpoints
- LangChain implementation
- UI implementation

### Sprint 1 Definition of Done
- Application boots locally
- `/v1/health` is implemented and tested
- `X-Request-ID` is returned on responses and traceable in logs
- Logging and error middleware are covered by deterministic tests
- `npm run typecheck`, `npm test`, `npm run test:coverage`, and `npm run test:report` all pass
- Architecture claims used by Sprint 1 are verified in actual code

---

## 6. Sprint 2: Retrieval and Search Building Blocks

### Objective
Implement the retrieval layer and provider abstractions required for semantic search inputs.

### Required Deliverables
- Embedding provider abstraction
- BM25 repository contract
- Vector repository contract
- `POST /v1/embeddings`
- `POST /v1/search/bm25`
- `POST /v1/search/vector`
- `GET /v1/health/db`

### Explicit Out of Scope
- Full orchestration graph
- LangChain runtime adoption
- Review UI

### Sprint 2 Definition of Done
- Retrieval endpoints are implemented and tested
- Provider and repository abstractions exist and are deterministic in default test lane
- Manual-equivalent retrieval smoke passes
- Any live validation remains explicitly opt-in
- Architecture claims used by Sprint 2 are verified in code and runtime behavior

---

## 7. Sprint 3: LangChain Orchestration and Review UI

### Objective
Implement the intelligence layer with explicit LangChain adoption and deliver the review UI defined in the workspace design docs.

### Required Deliverables
- LangChain JS/TS dependencies added to the codebase
- Source orchestration module for LangChain-based pipeline ownership
- Hybrid retrieval orchestration
- RRF fusion
- Rerank orchestration
- Graceful degradation handling
- `POST /v1/search/hybrid`
- `POST /v1/search/rerank`
- `POST /v1/search`
- Single-page UI implemented according to [docs/UI_DESIGN_SPRINT3.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/UI_DESIGN_SPRINT3.md)

### Mandatory LangChain Acceptance Checks
- LangChain packages exist in `package.json`
- LangChain orchestration source modules exist in code
- Runtime orchestration path is invoked by active endpoint flow
- Tests cover LangChain-driven success and fallback behavior

### Mandatory UI Acceptance Checks
- Running UI route exists
- UI is wired to backend endpoints
- UI implements Scenario Selector, Input Panel, Result Panel, Resilience Panel, and Evidence Panel
- UI manual smoke covers Top-fit shortlist, Skill synonym recall, and Fallback resilience

### Sprint 3 Definition of Done
- Full search flow is implemented and green in deterministic tests
- LangChain is verified in dependencies, code, and runtime behavior
- Fallback metadata contract is stable in both API and UI
- UI is implemented and manually validated with evidence capture
- Architecture claims used by Sprint 3 are verified against code before closure

---

## 8. Architecture-to-Code Parity Gate

For each sprint, verify before closure:

1. Dependency presence if a library/framework is named
2. Source path presence if a module/folder is named
3. Route presence if an endpoint is named
4. Runtime behavior if a flow/integration is named
5. Test presence if a contract/fallback/governance rule is named

Examples:
- If LangChain is claimed, `package.json` and source code must prove it.
- If UI is claimed, the running app must prove it.
- If fallback behavior is claimed, response payloads and tests must prove it.

---

## 9. Quality Gates

### Deterministic Gate
- `npm run typecheck`
- `npm test`
- `npm run test:coverage`
- `npm run test:report`

### Live Gate
- Run only when explicitly enabled and credentials are present
- Remain outside default deterministic CI

### Coverage Baseline
- Branches >= 80%
- Functions >= 85%
- Lines >= 90%
- Statements >= 90%

---

## 10. Current Execution Decision

Implementation proceeds to Sprint 3 after verified Sprint 2 closure.

- Historical code may be used as reference or as implementation substrate.
- No historical feature is treated as complete until it is validated against this charter.
- LangChain remains planned for Sprint 3 unless this charter is intentionally revised.

### Sprint 1 Closure Evidence (2026-03-15)
- Health runtime contract verified (`GET /v1/health` with `X-Request-ID`).
- Sprint 1 scoped tests passed:
	- `tests/unit/LoggingMiddleware.test.ts`
	- `tests/unit/LoggingMiddleware.branch.test.ts`
	- `tests/unit/LoggingService.test.ts`
	- `tests/unit/ErrorMiddleware.test.ts`
	- `tests/integration/health.integration.test.ts`
- Deterministic gate status recorded as passing in execution terminals.

### Sprint 2 Closure Evidence (2026-03-15)
- Scoped deterministic parity suite passed (Sprint 1 regression + Sprint 2 scope): 11 suites, 24 tests, all passing.
- Sprint 2 runtime contracts verified:
	- `POST /v1/embeddings`
	- `POST /v1/search/vector`
	- `POST /v1/search/bm25`
	- `GET /v1/health/db`
- Compile gate verified (`npm run typecheck`).

### Sprint 3 Closure Evidence (2026-03-15)
- LangChain orchestration delivered:
	- dependencies: `@langchain/core`, `zod`
	- module: `src/services/orchestration/LangChainSearchOrchestrator.ts`
	- endpoint wiring: `POST /v1/search`, `POST /v1/search/hybrid`, `POST /v1/search/rerank`
- Sprint 3 UI delivered:
	- single-page review UI: `public/index.html`
	- manual scenario evidence: `reports/sprint3-ui-manual-smoke.json` (MS3-1/MS3-2/MS3-3 all pass)
	- reviewer confirmation: manual UI verification completed; functionalities validated as good
- Deterministic gate closure:
	- `npm run typecheck`
	- `npm test`
	- `npm run test:coverage`
	- `npm run test:report`
	- result: 15/15 suites, 44/44 tests passing; coverage thresholds satisfied
- Live gate closure (opt-in):
	- command: `RUN_LIVE_TESTS=true npm run test:live`
	- result: 2/2 suites, 6/6 tests passing
