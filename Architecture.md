# Architecture: AI-Powered Resume Search Agent

- **Version:** 2.4.0
- **Status:** Project Completed (Phases 1–3 Signed Off)
- **Date:** 2026-03-07
- **Owner:** Baskar Padmanaban

**Usage Note:** This document is a reference architecture and implementation blueprint for new project delivery. Statements written as implemented architecture are design targets for future builds unless they are separately verified against the codebase.

**Planning Rule:** This document must not be treated as evidence that a feature, dependency, module, or framework already exists in the current repository. Delivery planning and review must confirm presence in code before assuming implementation.

## 1. Product Vision and Business Outcome

### Problem
Traditional keyword-only search misses qualified candidates because equivalent skills and roles are expressed with different terminology.

### Solution
A neural search backend combining:
- **Hybrid Retrieval:** BM25 + Vector search in parallel
- **LLM Re-ranking:** Semantic final ordering over retrieved candidates

### Target Outcomes
- Reduce manual screening effort by ~60%
- Deliver search responses within sub-5s SLA for low-to-moderate traffic

## 2. Architecture Drivers

- Quality over raw throughput (enterprise relevance quality first)
- Deterministic observability (request correlation and structured logs)
- Graceful degradation (useful output even when one provider fails)
- Clear separation of concerns (API, Orchestration, Retrieval, Adapters, Governance)

## 3. ADR-Aligned Decisions

### ADR-001 — Hybrid Search Strategy (Accepted)
- Use MongoDB Atlas for parallel BM25 + Vector retrieval
- Merge ranked lists using Reciprocal Rank Fusion (RRF) before LLM re-ranking
- **Rationale:** Improve both precision (technical keywords/acronyms) and recall (conceptual matches)

### ADR-002 — Observability via Global Request Correlation (Accepted)
- Generate UUID v4 `requestId` per request in middleware
- Propagate as response header `X-Request-ID`
- Include `requestId` in every structured log entry
- **Outcome:** Complete traceability for QA audits and production debugging

### ADR-003 — LLM and Embedding Providers (Accepted)
- **Embeddings:** Mistral-Embed (1024D+ class requirement)
- **Re-ranking:** Groq-hosted Llama model for low-latency reasoning
- **Tradeoff:** Two external providers require explicit fallback and resiliency handling

## 4. System Context (Logical)

### Clients
- QA tools (Postman, curl)
- Future UI / API consumers

### Core API Service
- Node.js + Express monolith
- Versioned endpoints under `/v1`

### External Dependencies
- MongoDB Atlas (`resumes` collection)
- Mistral API (embeddings)
- Groq API (LLM re-ranking/summarization)

## 5. Technical Architecture (LangChain-Orchestrated 5-Part Backend + Testing Blueprint)

### 5.0 Architecture Evolution Diagram (Legacy vs LangChain Orchestration)

```mermaid
flowchart LR
	subgraph L[Legacy Service-Centric Orchestration]
		LC[Client]
		LR[Express Routes]
		LS[SearchService<br/>Embedding + Retrieval + Fusion + Rerank + Summary]
		LP[Mistral/Groq Provider Calls]
		LDB[(MongoDB Atlas)]
		LM[Middleware<br/>requestId + logging + errors]

		LC --> LR --> LS
		LS --> LDB
		LS --> LP
		LR -.governed by .-> LM
	end

	subgraph N[LangChain-Adopting Orchestration (Current)]
		NC[Client]
		NA[API Layer<br/>Routes + Validators]
		NO[Orchestration Layer<br/>RunnableSequence / RunnableParallel]
		NR[Retrieval Layer<br/>BM25 + Vector Repositories]
		NP[Provider Adapter Layer<br/>Mistral Embed / Groq Rerank-Summarize]
		NG[Governance Layer<br/>requestId + structured logs + policy]
		NDB[(MongoDB Atlas)]

		NC --> NA --> NO
		NO --> NR --> NDB
		NO --> NP
		NO -.callbacks + status metadata .-> NG
		NA -.transport + response invariants .-> NG
	end
```

![Architecture Evolution Fallback (SVG)](docs/images/architecture-legacy-vs-langchain.svg)

**Difference Summary**
- Legacy model concentrates orchestration and provider/retrieval coordination in a single service boundary.
- Current model elevates orchestration into explicit LangChain runnable stages with parallel retrieval and deterministic fusion contracts.
- Governance is now a first-class architectural owner for correlation, observability, and fallback policy enforcement.

### 5.1 API Layer (`src/routes` + route validators)
**Responsibilities**
- HTTP routing and versioning (`/v1`)
- Input normalization and request validation
- Response shaping and metadata contract enforcement
- No business logic and no provider-specific code

**Design Rule**
- Routes invoke one orchestration entrypoint and remain transport-only

### 5.2 Orchestration Layer (`src/services/orchestration`, LangChain JS/TS)
**Responsibilities**
- Own end-to-end search execution as a LangChain runnable graph
- Coordinate embedding, retrieval composition, fusion, rerank, and optional summarization
- Apply timeout/retry/circuit-breaker policies at runnable boundaries
- Enforce deterministic output schemas before API response mapping
- Propagate correlation context into callbacks and component status metadata

**Standard Pattern**
- `RunnableSequence` for linear stages (normalize -> embed -> fuse -> rerank -> summarize -> shape)
- `RunnableParallel` for BM25 and vector retrieval fan-out
- Custom fusion runnable for deterministic RRF merge contract
- Output parser/schema guards for stable response payloads
- Callback hooks for timing, tracing, and `requestId` propagation

### 5.3 Retrieval Layer (`src/repositories`)
**Responsibilities**
- MongoDB Atlas query execution only
- BM25 query pipelines
- Vector search query pipelines
- Deterministic repository contracts consumed by orchestration runnables

**Design Rule**
- LangChain is not used to replace direct Mongo query composition in repositories

### 5.4 Provider Adapter Layer (`src/providers` or `src/services/adapters`)
**Responsibilities**
- Mistral embedding adapter and Groq rerank/summarize adapter abstractions
- Provider-specific request shaping and response normalization
- Retry/backoff and timeout wiring delegated from orchestration policy
- Deterministic adapter interfaces for mocks and test doubles

**Design Rule**
- Provider choice remains unchanged (ADR-003): Mistral for embeddings, Groq for reranking/summarization

### 5.5 Governance Layer (`src/middleware` + observability utilities + policy modules)
**Responsibilities**
- `requestId` lifecycle and `X-Request-ID` invariants
- Structured logging, timing capture, and correlation-safe tracing
- Fallback state contracts: `degraded`, `fallbacks`, `componentStatus`
- Global error mapping and secure operational guardrails

**Design Rule**
- LangChain is orchestration infrastructure only; auth/security middleware and transport concerns stay outside chain logic

### 5.6 Testing and Quality Standards (LangChain-Aware Blueprint)
To achieve the 3-Pillar Strategy, the codebase uses a test architecture that isolates runnable stages while preserving API-level contract verification.

**Unit Testing Pattern**
- Scope: Single runnables, fusion logic, fallback transitions, and middleware units
- Isolation: `jest.mock()` for repositories and provider adapters
- Location: `tests/unit/**/*.test.ts` mirroring `src/`
- Determinism: Runnable-node tests assert stable schema outputs and explicit fallback metadata

**Integration Testing Pattern**
- Scope: Request-response contract and correlation lifecycle
- Tooling: Supertest against Express app without binding a network port
- Verification: HTTP status, `X-Request-ID`, JSON schema, and `degraded`/`fallbacks`/`componentStatus`

**Mocking Strategy**
- Mistral/Groq and embedding clients are invoked through adapter interfaces to avoid API-cost and latency coupling in deterministic lanes

**Execution and Reporting Standard**
- Test runner: Jest + Supertest
- Operational coverage thresholds, deterministic evidence reporting, and live-lane policy are governed in Section 13

## 6. Request Lifecycle (LangChain-Orchestrated End-to-End)

1. Request enters API and receives `requestId`
2. Middleware sets `X-Request-ID` on response and correlation context
3. Input is normalized and validated
4. Query embedding is generated through Mistral adapter
5. BM25 retrieval and vector retrieval execute in `RunnableParallel`
6. Results are merged by custom RRF fusion runnable
7. Merged results are reranked via Groq adapter
8. Optional summarization stage runs when requested
9. Response is shaped through schema guards and returned with correlation header
10. Structured logs emit stage timings and component status

### Fallback Branches (Contract-Preserving)
- Vector failure -> return BM25 results and mark vector fallback
- BM25 failure -> return vector results and mark BM25 fallback
- Rerank failure -> return fused non-LLM ordering
- Summarize failure -> return results without summaries plus warning
- Any partial failure still returns `degraded`/`fallbacks`/`componentStatus` without breaking `/v1` contract

Detailed resiliency policy and control expectations are defined in Section 10.

## 7. Data and Search Model

### Primary Collection
- `resumes`

### Search Inputs
- Unstructured resume text
- Derived/normalized metadata (skills, titles, summaries)

### Retrieval Methods
- BM25 (Atlas Search) for lexical precision
- Vector Search (Atlas Vector Search) for semantic relevance

### Fusion and Ranking
- RRF combines BM25 + Vector rank signals
- LLM re-ranking is the final semantic ordering stage

## 8. API Surface (`v1`)

### Foundation
- `GET /v1/health` — service health and runtime metadata
- `GET /v1/health/db` — Mongo connectivity and latency

### Search Building Blocks
- `POST /v1/embeddings`
- `POST /v1/search/bm25`
- `POST /v1/search/vector`
- `POST /v1/search/hybrid`
- `POST /v1/search/rerank`
- `POST /v1/search/summarize`

### Full Pipeline
- `POST /v1/search` — orchestration endpoint (hybrid retrieval + fusion + rerank + optional summary)

## 9. Observability and Logging Contract

Every request log must be a structured JSON object with at least:
- `timestamp`
- `requestId`
- `endpoint`
- `method`
- `statusCode`
- `durationMs`
- Optional `componentTimings` (`bm25Ms`, `vectorMs`, `rerankMs`, `summarizeMs`)

### Mandatory Invariant
- `X-Request-ID` response header value must match `requestId` in logs for the same request

### Enterprise Logging Standards
- Use UTC ISO-8601 timestamps for all events
- Include log level and component identifier for every emitted entry
- Never log secrets or raw PII; redact sensitive fields before persistence/export
- Preserve a stable log schema across releases for audit and dashboard continuity

## 10. Resiliency and Fallback Policy

If dependency failures occur:
- Vector failure: return BM25 results, mark vector fallback in response metadata
- BM25 failure: return vector results, mark BM25 fallback in response metadata
- LLM rerank failure: return fused non-LLM ordering
- LLM summarize failure: return results without summaries plus warning

### Enterprise Resiliency Standards
- All outbound dependency calls must enforce bounded timeout budgets
- Retry policies must be capped, jittered, and limited to safe/idempotent operations
- Circuit-breaker state transitions must be observable through structured logs/metrics
- Fallback paths are required to preserve API contract shape and correlation metadata

## 11. Security and Operational Guardrails

- Environment-driven secrets and model configs (`.env`)
- Strict request payload size limits
- Centralized error handling without leaking sensitive internals
- URL-based API versioning (`/v1`) to prevent breaking client contracts

### Enterprise Security Standards
- Apply least-privilege access for database and provider credentials
- Rotate secrets on a defined schedule and immediately upon exposure suspicion
- Validate and sanitize all external inputs before orchestration entry
- Restrict outbound network access to approved provider and data endpoints

## 12. Delivery Roadmap

### Phase 1 — Foundation
- Project scaffold
- Global request correlation and logging
- `/v1/health`

### Phase 2 — Retrieval
- Embedding service integration (Mistral)
- MongoDB vector and BM25 retrieval
- `/v1/embeddings`, `/v1/search/vector`, `/v1/search/bm25`

### Phase 3 — Intelligence
- RRF merge + LLM reranking (Groq)
- Full `/v1/search` orchestration
- Graceful degradation verification

### Sprint 3 Initialization Snapshot (Current)
- Implemented baseline endpoints: `/v1/search/hybrid`, `/v1/search/rerank`, `/v1/search`
- Implemented fallback metadata contract: `degraded`, `fallbacks`, `componentStatus`
- Reranking currently runs via provider abstraction with deterministic in-memory baseline; live Groq execution remains an opt-in credential-gated path

## 13. Quality Gates (Test Pyramid)

### Unit (Majority)
- Logging middleware behavior
- Logging service schema
- RRF scoring and merge logic
- Service-level fallback logic

### Integration
- Route ↔ middleware wiring
- Endpoint contracts and headers
- Provider/repository interaction boundaries
- Opt-in live integration suite with credential gating (S2-LIVE)

### E2E/Smoke
- Health and core search path
- Log-header correlation verification

### Enforced Global Coverage Gate
- Branches: >= 80%
- Functions: >= 85%
- Lines: >= 90%
- Statements: >= 90%

These thresholds are enforced in Jest config and cause non-zero exit on violation.

### QA Audit Commands
- `npm test` -> deterministic gate for sprint contracts and regression validation
- `npm run test:coverage` -> coverage-focused audit (text, lcov, html) for deterministic gate
- `npm run test:report` -> deterministic evidence report at `reports/test-report.html`
- `npm run test:live` -> credential-gated live integration suite only (`tests/integration/live/s2-live.integration.test.ts`)
- `npm run test:live:report` -> live suite report generation and open

### Live Validation Policy
- Live tests are intentionally skipped in default CI unless `RUN_LIVE_TESTS=true`
- Required live credentials: `MISTRAL_API_KEY`, `MONGODB_URI`
- Coverage thresholds are enforced on deterministic lane, not on live lane
- Recommended execution window: staging/nightly or pre-release gate, not per-commit pipeline
- Release gate: no progression to next phase until current phase gates are green and report evidence is available

## 14. Traceability to ADRs

- Hybrid retrieval + RRF -> ADR-001
- Mandatory `X-Request-ID` lifecycle -> ADR-002
- Mistral embeddings + Groq reranking -> ADR-003

This document is the architecture baseline for planning and implementing new project iterations. Code presence must be verified independently before treating any described capability as delivered in the current repository.
