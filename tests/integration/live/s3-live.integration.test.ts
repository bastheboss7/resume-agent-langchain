import 'dotenv/config';
import request from 'supertest';
import { app } from '../../../src/app';
import { ResumeRepository } from '../../../src/repositories/ResumeRepository';

const isLiveEnabled = process.env.RUN_LIVE_TESTS === 'true';
const requiredCredentials = ['GROQ_API_KEY', 'MISTRAL_API_KEY', 'MONGODB_URI'];

const hasAllCredentials = requiredCredentials.every((name) => {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length > 0;
});

const describeLive = isLiveEnabled ? describe : describe.skip;

describeLive('Sprint 3 Live Validation (Credential-Gated)', () => {
  beforeAll(() => {
    if (!hasAllCredentials) {
      throw new Error('Live validation requires GROQ_API_KEY, MISTRAL_API_KEY, and MONGODB_URI.');
    }
  });

  afterAll(async () => {
    await ResumeRepository.closeConnection();
  });

  it('[S3-LIVE-001] Rerank Live Contract > Why: Verifies rerank endpoint behavior under credential-enabled execution lane', async () => {
    const response = await request(app)
      .post('/v1/search/rerank')
      .send({
        query: 'qa automation engineer',
        topK: 3,
        candidates: [
          { id: 'cand-001', name: 'Ava Raman', title: 'Senior QA Automation Engineer', score: 0.93 },
          { id: 'cand-002', name: 'Karthik Rao', title: 'SDET Lead', score: 0.9 },
          { id: 'cand-003', name: 'Nisha Iyer', title: 'Test Automation Engineer', score: 0.89 },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('rerank');
    expect(response.body.candidates.length).toBeGreaterThan(0);
    expect(response.body.componentStatus.rerank).toBe('success');
  });

  it('[S3-LIVE-002] Hybrid Live Contract > Why: Verifies hybrid endpoint metadata and correlation headers in live lane', async () => {
    const response = await request(app)
      .post('/v1/search/hybrid')
      .send({ query: 'qa automation engineer selenium', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('hybrid');
    expect(response.body.componentStatus).toEqual(
      expect.objectContaining({
        bm25: expect.any(String),
        vector: expect.any(String),
      }),
    );
    expect(Array.isArray(response.body.fallbacks)).toBe(true);
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S3-LIVE-003] Negative Validation Semantics > Why: Keeps failure behavior deterministic and auditable in live lane', async () => {
    const response = await request(app)
      .post('/v1/search/rerank')
      .send({ query: '', topK: 0, candidates: [] });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.requestId).toBeDefined();
  });
});
