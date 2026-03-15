# Context Baseline: Resume Agent Delivery

**Version:** 1.0.0  
**Status:** Baseline Reference  
**Date:** 2026-03-15  
**Purpose:** Reusable execution context template for future project iterations

---

## 1. Purpose

This document provides the lightweight execution context to be used alongside the baseline charter.

It is intended for active delivery tracking, day-to-day implementation guidance, and sprint execution discipline.

Use this file as the starting template when launching a new implementation cycle.

---

## 2. Primary References

- Architecture baseline: [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md)
- Charter baseline: [docs/PROJECT_CHARTER_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/PROJECT_CHARTER_BASELINE.md)
- Active execution charter: project-level charter for the current implementation cycle
- ADRs: [docs/adr/](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/adr)
- Sprint 3 UI design: [docs/UI_DESIGN_SPRINT3.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/UI_DESIGN_SPRINT3.md)

---

## 3. Operating Rules

### 3.1 Code-First Verification
- Never assume a feature exists because it appears in architecture or planning documents.
- Verify implementation in source code, dependencies, routes, runtime behavior, and tests before marking it as delivered.
- Documentation alone is not evidence of implementation.

### 3.2 Architecture Reference Rule
- [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md) is a blueprint for new implementation work.
- It may define intended structure, future-state shape, or delivery targets.
- It must not be treated as proof that the current repository already contains every described capability.

### 3.3 Sprint Closure Rule
- A sprint closes only when:
  - sprint-scoped code is present
  - required tests are green
  - runtime behavior is verified
  - architecture-to-code parity is reviewed
  - required evidence is captured

### 3.4 UI Delivery Rule
- If a sprint includes a workspace UI design document, the UI must be implemented in that sprint unless the scope is formally changed.
- UI completion requires a running route, backend wiring, and evidence capture.

---

## 4. Non-Negotiable Guardrails

- Maintain 5-part ownership boundaries: API / Orchestration / Retrieval / Provider Adapters / Governance.
- Preserve `X-Request-ID` and structured logging invariants.
- Keep deterministic fallback metadata visible:
  - `degraded`
  - `fallbacks`
  - `componentStatus`
- Keep provider integrations abstracted for deterministic testing.
- Keep orchestration separate from transport/auth/security middleware.
- Keep repository query composition outside orchestration abstractions.

### LangChain Guardrail
- LangChain must not be described as implemented unless its dependencies and orchestration code are verified in the repository.
- If intended for future adoption, it must remain labeled as target-state until delivered.

---

## 5. Default Three-Sprint Tracking Model

### Sprint 1 — Foundation and Governance
- Objective: API shell, request correlation, logging, health, error handling
- Required proof: routes, middleware, tests, runtime verification

### Sprint 2 — Retrieval and Search Building Blocks
- Objective: embeddings, BM25, vector retrieval, DB health, deterministic repository/provider abstractions
- Required proof: endpoints, retrieval tests, manual-equivalent smoke validation, optional live path

### Sprint 3 — Intelligence and Review UI
- Objective: hybrid orchestration, rerank flow, graceful degradation, wired UI implementation
- Required proof: full-search endpoints, fallback visibility, working review UI, UI evidence capture

---

## 6. Required Validation Loop

Run all of the following before closing any sprint item:

1. `npm run typecheck`
2. `npm test`
3. `npm run test:coverage`
4. `npm run test:report`

All four must pass for deterministic acceptance.

---

## 7. Architecture-to-Code Parity Checklist

Before accepting any architecture statement as delivered, verify:

1. Dependency presence in `package.json` if a framework/library is named
2. Source path presence if a folder/module is named
3. Route presence if an endpoint is named
4. Runtime behavior if a flow or integration is named
5. Test presence if a contract/fallback/governance rule is named

### Examples
- If architecture says LangChain is used, verify LangChain packages and source modules exist.
- If architecture says Sprint 3 includes UI, verify the UI route exists and is wired.
- If architecture says a fallback exists, verify the response contract and tests prove it.

---

## 8. Evidence Expectations

### Engineering Evidence
- Deterministic test results
- Coverage report
- HTML report or equivalent execution output

### Runtime Evidence
- Route response examples
- Header/log correlation proof where required
- Live execution evidence when enabled

### UI Evidence
- Screenshot or equivalent artifact
- Reviewer notes
- Pass/fail verdict
- Scenario timestamp

---

## 9. Template Current-Focus Section

Use the following pattern in an active context file for a new project cycle:

- Sprint: current sprint number and name
- Current objective: the single most important active delivery goal
- Current blockers: only real blockers, not assumptions
- Latest evidence: most recent validated artifact or report
- Constraints: quality gates or operational constraints currently in force

---

## 10. Template Active Tracker Section

Use the following pattern when initializing a new active execution context:

- Sprint 1: not started / in progress / completed
- Sprint 2: not started / in progress / completed
- Sprint 3: not started / in progress / completed
- Architecture/code parity status: not reviewed / reviewed / blocked
- UI delivery status: not started / in progress / completed

Do not mark any line complete without code-level verification.

---

## 11. Future Use Rule

When a new project or new delivery cycle begins:

- copy this baseline into the active context file
- tailor sprint-specific status values
- keep the verification rules intact
- keep UI and architecture-to-code parity checks explicit

This baseline is intended to reduce assumption-based planning and preserve delivery traceability.
