import request from 'supertest';
import { app } from '../../src/app';
import { DatabaseHealthService } from '../../src/services/DatabaseHealthService';
import { EmbeddingService } from '../../src/services/EmbeddingService';
import { LangChainSearchOrchestrator } from '../../src/services/orchestration/LangChainSearchOrchestrator';

describe('Sprint 2 Retrieval APIs', () => {
  it('[S2-003] Embeddings Endpoint Contract > Why: Confirms embedding service returns model metadata and vector payload for retrieval', async () => {
    const response = await request(app).post('/v1/embeddings').send({ query: 'senior node engineer' });

    expect(response.status).toBe(200);
    expect(response.body.model).toBeDefined();
    expect(response.body.dimensions).toBeGreaterThan(0);
    expect(Array.isArray(response.body.embedding)).toBe(true);
    expect(response.body.embedding.length).toBe(response.body.dimensions);
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S2-004] Vector Search Endpoint Contract > Why: Ensures semantic retrieval contract returns ranked candidates with correlation header', async () => {
    const response = await request(app).post('/v1/search/vector').send({ query: 'qa automation', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('vector');
    expect(response.body.topK).toBe(3);
    expect(Array.isArray(response.body.candidates)).toBe(true);
    expect(response.body.candidates.length).toBeGreaterThan(0);
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S2-004A] BM25 Search Endpoint Contract > Why: Ensures lexical retrieval contract returns ranked candidates with stable shape', async () => {
    const response = await request(app).post('/v1/search/bm25').send({ query: 'qa automation', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('bm25');
    expect(response.body.topK).toBe(3);
    expect(Array.isArray(response.body.candidates)).toBe(true);
    expect(response.body.candidates.length).toBeGreaterThan(0);
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S2-005] DB Health Endpoint Contract > Why: Verifies data-plane readiness checks expose stable status and latency metadata', async () => {
    const response = await request(app).get('/v1/health/db');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('UP');
    expect(typeof response.body.latencyMs).toBe('number');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S2-006] Retrieval Correlation Audit > Why: Guarantees retrieval endpoints preserve request-id consistency across logs and headers', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {
      return;
    });

    const response = await request(app).post('/v1/embeddings').send({ query: 'mongo db vector' });
    const requestId = response.headers['x-request-id'];

    expect(requestId).toBeDefined();

    const lastCall = logSpy.mock.calls.at(-1);
    expect(lastCall).toBeDefined();

    const logPayload = JSON.parse(String(lastCall?.[0])) as { requestId?: string };
    expect(logPayload.requestId).toBe(requestId);

    logSpy.mockRestore();
  });

  it('[S2-007] Validation Contract on Empty Query > Why: Guarantees malformed payloads return deterministic validation errors', async () => {
    const response = await request(app).post('/v1/embeddings').send({ query: '' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeDefined();
  });

  it('[S2-008] Validation Contract on Invalid topK > Why: Prevents unstable retrieval fanout from invalid cardinality inputs', async () => {
    const response = await request(app).post('/v1/search/vector').send({ query: 'qa', topK: 0 });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('[S2-009] Not Found Contract > Why: Preserves stable not-found semantics for unknown route calls', async () => {
    const response = await request(app).get('/v1/unknown-route');

    expect(response.status).toBe(404);
    expect(response.body.code).toBe('NOT_FOUND');
    expect(response.body.requestId).toBeDefined();
  });

  it('[S2-010] DB Health Failure Contract > Why: Ensures dependency failures are observable with stable internal-error envelope', async () => {
    const spy = jest.spyOn(DatabaseHealthService.prototype, 'check').mockRejectedValue(new Error('db down'));

    const response = await request(app).get('/v1/health/db');

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S2-011A] BM25 Route Failure Contract > Why: Ensures route-level catch path returns deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(LangChainSearchOrchestrator.prototype, 'bm25Search')
      .mockRejectedValue(new Error('bm25 down'));

    const response = await request(app).post('/v1/search/bm25').send({ query: 'qa automation', topK: 3 });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S2-012A] Embeddings Route Failure Contract > Why: Ensures route-level catch path returns deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(EmbeddingService.prototype, 'createEmbedding')
      .mockRejectedValue(new Error('embedding provider down'));

    const response = await request(app).post('/v1/embeddings').send({ query: 'qa automation' });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S2-013A] Vector Route Failure Contract > Why: Ensures route-level catch path returns deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(LangChainSearchOrchestrator.prototype, 'vectorSearch')
      .mockRejectedValue(new Error('vector down'));

    const response = await request(app).post('/v1/search/vector').send({ query: 'qa automation', topK: 3 });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });
});
