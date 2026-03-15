# Resume Agent LangChain (Node.js + TypeScript)

Resume Agent is an API-first retrieval and ranking service for resume search with a Sprint 3 single-page review UI.

It implements a **5-part architecture model**:
1. API Layer (Express routes)
2. Orchestration Layer (search composition + fallback behavior)
3. Retrieval Layer (BM25/vector repository contracts)
4. Provider Adapter Layer (embedding/rerank providers)
5. Governance Layer (request correlation, structured logs, error contracts)

## What is implemented

- Health and DB health contracts
- Embeddings endpoint
- Vector, BM25, Hybrid, Rerank, and Full search endpoints
- Explicit fallback metadata contract for degraded behavior:
  - `degraded`
  - `fallbacks`
  - `componentStatus`
- Request correlation via `X-Request-ID` for every response
- Sprint 3 manual smoke UI at `/` with scenario-driven workflow
- Deterministic test lane and optional credential-gated live lane

## Tech stack

- Node.js + Express
- TypeScript
- Jest + Supertest
- `tsx` for local dev run/watch

## Quick start

### Prerequisites

- Node.js 18+ (recommended 20+)
- npm

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

This starts the server and opens Chrome at `http://localhost:3000`.

- UI page: `http://localhost:3000/`
- Health: `http://localhost:3000/v1/health`
- DB Health: `http://localhost:3000/v1/health/db`

### Build and start

```bash
npm run build
npm run start
```

## Environment variables

Create a `.env` file at project root as needed.

### Core runtime

- `PORT` (default: `3000`)
- `NODE_ENV` (default: `development`)

### Provider tuning (optional)

- `MISTRAL_MODEL` (default: `mistral-embed`)
- `MISTRAL_EMBED_DIMENSIONS` (default: `16`)
- `GROQ_MODEL` (default: `llama-3.1-8b-instant`)

### Live validation (only for live suites)

- `RUN_LIVE_TESTS=true`
- `MISTRAL_API_KEY`
- `MONGODB_URI`
- `GROQ_API_KEY` (required for Sprint 3 live suite)

## API endpoints

Base path: `/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service health |
| GET | `/health/db` | DB connectivity health contract |
| POST | `/embeddings` | Query embedding generation |
| POST | `/search/vector` | Vector search |
| POST | `/search/bm25` | BM25 search |
| POST | `/search/hybrid` | Hybrid search (RRF fusion) |
| POST | `/search/rerank` | Rerank candidate list |
| POST | `/search` | Full pipeline (hybrid + rerank + fallback metadata) |

### Example: full search

```bash
curl -s -X POST http://localhost:3000/v1/search \
  -H "Content-Type: application/json" \
  -d '{"query":"qa automation engineer selenium","topK":3}'
```

### Example: controlled fallback scenario (Sprint 3 UI/MS3-3)

```bash
curl -s -X POST http://localhost:3000/v1/search \
  -H "Content-Type: application/json" \
  -d '{"query":"api automation tester postman rest assured","topK":3,"forceRerankFailure":true}'
```

## Sprint 3 UI (single-page manual smoke console)

Open `http://localhost:3000/` and run:

- MS3-1 Top-fit shortlist
- MS3-2 Skill synonym recall
- MS3-3 Fallback resilience

The UI includes:
- Scenario Selector
- Input Panel
- Result Panel + verdict
- Resilience Panel (degradation metadata)
- Evidence Panel (notes/sign-off fields)

## Test and quality gates

### Deterministic lane (default)

```bash
npm run typecheck
npm test
npm run test:coverage
npm run test:report
```

Coverage thresholds:
- Branches >= 80%
- Functions >= 85%
- Lines >= 90%
- Statements >= 90%

### Live lane (opt-in)

```bash
npm run test:live:s2
npm run test:live:s3
npm run test:live
```

Live tests are credential-gated and excluded from default deterministic CI flow.

## Evidence and reports

- HTML test report: `reports/test-report.html`
- Sprint 3 manual smoke evidence script: `scripts/sprint3-manual-smoke.js`
- Sprint 3 manual smoke artifact: `reports/sprint3-ui-manual-smoke.json`

## Project docs

- Architecture baseline: `Architecture.md`
- Delivery charter and DoD: `PROJECT_CHARTER.md`
- Active execution context: `context.md`
- Sprint 3 UI design: `docs/UI_DESIGN_SPRINT3.md`
- ADRs: `docs/adr/`

## Notes

- Current repository behavior uses deterministic provider/repository implementations for stable CI and smoke validation.
- Live suites are intentionally separated so deterministic CI remains stable and fast.
