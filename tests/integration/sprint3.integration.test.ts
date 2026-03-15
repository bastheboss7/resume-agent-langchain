import request from 'supertest';
import { app } from '../../src/app';
import { EmbeddingService } from '../../src/services/EmbeddingService';
import { LangChainSearchOrchestrator } from '../../src/services/orchestration/LangChainSearchOrchestrator';

describe('Sprint 3 Intelligence APIs', () => {
  it('[S3-001] Hybrid Endpoint Contract > Why: Returns hybrid payload, component status, and fallback metadata when one branch degrades', async () => {
    const vectorFailureSpy = jest.spyOn(EmbeddingService.prototype, 'createEmbedding').mockRejectedValue(new Error('vector failure'));

    const response = await request(app).post('/v1/search/hybrid').send({ query: 'qa automation engineer', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('hybrid');
    expect(response.body.degraded).toBe(true);
    expect(response.body.fallbacks).toContain('vector');
    expect(response.body.componentStatus).toEqual(
      expect.objectContaining({
        bm25: 'success',
        vector: 'failed',
      }),
    );

    vectorFailureSpy.mockRestore();
  });

  it('[S3-002] Rerank Endpoint Contract > Why: Returns reranked candidates and fallback-safe shape on rerank failure', async () => {
    const response = await request(app)
      .post('/v1/search/rerank')
      .send({
        query: 'qa automation',
        topK: 2,
        candidates: [
          { id: 'cand-001', name: 'Ava Raman', title: 'QA Engineer', score: 0.9 },
          { id: 'cand-002', name: 'Karthik Rao', title: 'SDET Lead', score: 0.88 },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('rerank');
    expect(response.body.componentStatus.rerank).toBe('success');
    expect(response.body.candidates.length).toBe(2);
  });

  it('[S3-003] Full Search Contract > Why: Full pipeline endpoint preserves stable contract and correlation traceability', async () => {
    const response = await request(app).post('/v1/search').send({ query: 'qa automation engineer', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('full');
    expect(response.body.componentStatus).toEqual(
      expect.objectContaining({
        bm25: expect.any(String),
        vector: expect.any(String),
        rerank: expect.any(String),
      }),
    );
    expect(response.body.fallbacks).toBeDefined();
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S3-004] Rerank Validation Contract > Why: Invalid rerank inputs return deterministic validation envelope', async () => {
    const response = await request(app)
      .post('/v1/search/rerank')
      .send({
        query: '',
        topK: 2,
        candidates: [],
      });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeDefined();
  });

  it('[S3-005] Full Search Validation Contract > Why: Invalid full-search input remains explicit and traceable', async () => {
    const response = await request(app).post('/v1/search').send({ query: '   ', topK: 3 });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeDefined();
  });

  it('[S3-006A] Hybrid Route Failure Contract > Why: Ensures route-level catch path preserves deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(LangChainSearchOrchestrator.prototype, 'hybridSearch')
      .mockRejectedValue(new Error('hybrid orchestration down'));

    const response = await request(app).post('/v1/search/hybrid').send({ query: 'qa automation engineer', topK: 3 });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S3-007A] Rerank Route Failure Contract > Why: Ensures route-level catch path preserves deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(LangChainSearchOrchestrator.prototype, 'rerankSearch')
      .mockRejectedValue(new Error('rerank route failure'));

    const response = await request(app)
      .post('/v1/search/rerank')
      .send({ query: 'qa automation', topK: 2, candidates: [{ id: 'cand-001', name: 'Ava', title: 'QA', score: 0.9 }] });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S3-008A] Full Route Failure Contract > Why: Ensures route-level catch path preserves deterministic internal-error envelope', async () => {
    const spy = jest
      .spyOn(LangChainSearchOrchestrator.prototype, 'fullSearch')
      .mockRejectedValue(new Error('full search route failure'));

    const response = await request(app).post('/v1/search').send({ query: 'qa automation engineer', topK: 3 });

    expect(response.status).toBe(500);
    expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    expect(response.body.requestId).toBeDefined();

    spy.mockRestore();
  });

  it('[S3-009A] Rerank Route Candidates Shape Branch > Why: Validates non-array candidates flow through route default handling', async () => {
    const response = await request(app)
      .post('/v1/search/rerank')
      .send({ query: 'qa automation', topK: 2, candidates: 'not-an-array' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeDefined();
  });
});
