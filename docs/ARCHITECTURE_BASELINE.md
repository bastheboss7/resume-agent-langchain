# Architecture Baseline: Resume Agent Implementation Blueprint

**Version:** 1.0.0  
**Status:** Baseline Reference  
**Date:** 2026-03-15  
**Purpose:** Architecture reference for new implementation cycles

---

## 1. Purpose

This document defines the intended architecture shape for future Resume Agent implementations.

It is a planning and implementation blueprint, not proof that the current repository already contains every described capability.

All claims in active sprint planning must be verified in code before they are treated as delivered.

---

## 2. Architecture Principles

- Clear separation of concerns
- Deterministic observability
- Graceful degradation
- Architecture-to-code traceability
- UI delivery as part of product scope when planned

---

## 3. Five-Part Ownership Model

### 3.1 API Layer
- Express routes
- request/response transport handling
- versioned endpoint surface under `/v1`

### 3.2 Orchestration Layer
- search execution coordination
- retrieval composition
- fusion, rerank, fallback flow
- LangChain may be used here if explicitly implemented

### 3.3 Retrieval Layer
- repository contracts
- BM25 query logic
- vector query logic

### 3.4 Provider Adapter Layer
- embedding provider abstraction
- rerank provider abstraction
- deterministic provider interfaces for tests

### 3.5 Governance Layer
- `X-Request-ID` lifecycle
- structured logging
- global error handling
- fallback metadata contract

---

## 4. LangChain Positioning

LangChain is optional architecture infrastructure for orchestration only.

If adopted, it must be limited to:
- embedding/retrieval composition
- rerank flow composition
- fallback stage coordination
- output shaping support

It must not absorb:
- Express transport concerns
- auth/security middleware
- direct repository query composition

### Verification Rule
LangChain may only be described as implemented when:
- LangChain dependencies exist in `package.json`
- orchestration source modules exist in code
- runtime endpoint flow invokes them
- tests prove the behavior

---

## 5. Core Runtime Contracts

### 5.1 Observability Contract
- every request gets a unique `requestId`
- every response includes `X-Request-ID`
- every request emits structured logs

### 5.2 Fallback Contract
- `degraded`
- `fallbacks`
- `componentStatus`

### 5.3 Endpoint Families
- health
- embeddings
- retrieval building blocks
- hybrid/full search orchestration
- review UI route when Sprint 3 is active

---

## 6. Sprint-Aligned Architecture Expectations

### Sprint 1
- API + Governance layers implemented
- no retrieval/orchestration/UI assumptions beyond Sprint 1 scope

### Sprint 2
- Retrieval + Provider Adapter layers implemented
- no claim of full orchestration unless explicitly delivered

### Sprint 3
- Orchestration layer delivered
- LangChain delivered only if explicitly in the sprint backlog
- UI delivered and wired per design documents

---

## 7. Architecture-to-Code Parity Requirement

Before any sprint closes, confirm:

1. dependencies named by architecture exist
2. modules/folders named by architecture exist
3. routes named by architecture exist
4. runtime behavior matches architecture claims
5. tests cover stated contracts and fallbacks

Documentation text alone is never enough.

---

## 8. Baseline Usage

Use this file as the architecture starting point for new project cycles.

When preparing a new active architecture or sprint plan:
- copy this baseline intent
- reconcile with [Architecture.md](/Users/baskarp/Automation-Projects/resume-agent-langchain/Architecture.md)
- label target-state versus delivered-state clearly
- require code verification before claiming implementation
