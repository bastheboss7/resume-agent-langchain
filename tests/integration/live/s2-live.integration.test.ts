import 'dotenv/config';
import request from 'supertest';
import { app } from '../../../src/app';
import { ResumeRepository } from '../../../src/repositories/ResumeRepository';

const isLiveEnabled = process.env.RUN_LIVE_TESTS === 'true';
const requiredCredentials = ['MISTRAL_API_KEY', 'MONGODB_URI'];

const hasAllCredentials = requiredCredentials.every((name) => {
  const value = process.env[name];
  return typeof value === 'string' && value.trim().length > 0;
});

const describeLive = isLiveEnabled ? describe : describe.skip;

describeLive('Sprint 2 Live Validation (Credential-Gated)', () => {
  beforeAll(() => {
    if (!hasAllCredentials) {
      throw new Error('Live validation requires MISTRAL_API_KEY and MONGODB_URI.');
    }
  });

  afterAll(async () => {
    await ResumeRepository.closeConnection();
  });

  it('[S2-LIVE-001] Embeddings Live Contract > Why: Verifies live lane embedding path with runtime credentials', async () => {
    const response = await request(app).post('/v1/embeddings').send({ query: 'senior node engineer' });

    expect(response.status).toBe(200);
    expect(response.body.model).toBeDefined();
    expect(response.body.dimensions).toBeGreaterThan(0);
    expect(response.body.embedding.length).toBe(response.body.dimensions);
  });

  it('[S2-LIVE-002] Vector Search Live Contract > Why: Verifies live lane vector retrieval path under credential-enabled run', async () => {
    const response = await request(app).post('/v1/search/vector').send({ query: 'node mongodb', topK: 3 });

    expect(response.status).toBe(200);
    expect(response.body.strategy).toBe('vector');
    expect(response.body.candidates.length).toBeGreaterThan(0);
  });

  it('[S2-LIVE-003] DB Health Live Contract > Why: Verifies live lane data-plane readiness path', async () => {
    const response = await request(app).get('/v1/health/db');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('UP');
    expect(typeof response.body.latencyMs).toBe('number');
  });
});
