# Development Strategy Baseline: Resume Agent Delivery

**Version:** 1.0.0  
**Status:** Baseline Reference  
**Date:** 2026-03-15  
**Purpose:** Future-safe execution strategy for new implementation cycles

---

## 1. Purpose

This strategy baseline defines how the team should execute new project cycles without repeating documentation drift, sprint scope slippage, or architecture assumption failures.

It supersedes sprint-specific tactical assumptions in older strategy notes when starting a fresh implementation cycle.

---

## 2. Strategy Principles

- Document before code, but verify code before claiming delivery
- Architecture is a blueprint, not implementation evidence
- Sprint plans must name implementation deliverables explicitly
- UI is mandatory when a sprint design document exists
- Quality gates are blocking, not advisory
- Architecture-to-code parity review is required at sprint closure

---

## 3. Execution Workflow

### Step 1: Freeze Inputs
Before coding starts, confirm consistency across:
- [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md)
- [docs/ARCHITECTURE_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/ARCHITECTURE_BASELINE.md)
- [docs/PROJECT_CHARTER_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/PROJECT_CHARTER_BASELINE.md)
- [docs/CONTEXT_BASELINE.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/docs/CONTEXT_BASELINE.md)
- applicable UI design documents

### Step 2: Create Active Sprint Documents
Create a fresh active charter and active context for the implementation cycle.

### Step 3: Implement by Sprint Scope
- Sprint 1: foundation/governance only
- Sprint 2: retrieval building blocks
- Sprint 3: orchestration plus UI

### Step 4: Verify by Code
Before marking any item complete, verify it through:
- source files
- dependencies
- routes
- runtime behavior
- tests

---

## 4. LangChain Planning Rule

If LangChain is intended:
- it must appear in the active sprint charter as an explicit implementation milestone
- it must have source ownership and acceptance criteria
- it must not be inferred from architecture wording alone

### Recommended Placement
- Sprint 1: no LangChain requirement unless minimal scaffolding is deliberately included
- Sprint 2: still optional unless orchestration adoption is intentionally pulled earlier
- Sprint 3: recommended sprint for explicit LangChain orchestration adoption

---

## 5. UI Planning Rule

If the workspace contains sprint-scoped UI design documents, UI implementation must be included in the corresponding sprint and treated as a product deliverable.

### Required UI Completion Evidence
- running UI route
- backend wiring
- manual smoke execution
- screenshots or equivalent evidence
- reviewer notes/sign-off

---

## 6. Mandatory Quality Gates

### Deterministic Gate
- `npm run typecheck`
- `npm test`
- `npm run test:coverage`
- `npm run test:report`

### Live Gate
- opt-in only
- isolated from default deterministic CI
- executed only with explicit credentials and purpose

---

## 7. Sprint Review Rule

At the end of each sprint, review:

1. what the charter claimed
2. what the code actually contains
3. what the runtime actually proves
4. what the tests actually cover

Any mismatch must be resolved before sprint sign-off.

---

## 8. Baseline Usage

Use this file as the starting strategy for future project cycles.

Do not use sprint-specific historical strategy text as the main execution reference when starting fresh work.
