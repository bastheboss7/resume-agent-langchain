import { HttpError } from '../../src/errors/HttpError';
import { RerankService } from '../../src/services/RerankService';

describe('RerankService Validation', () => {
  it('[S3-004] Rerank Validation Empty Query > Why: Rejects malformed query input with deterministic error semantics', async () => {
    const service = new RerankService();

    await expect(service.rerankCandidates('   ', [{ id: '1', name: 'A', title: 'QA', score: 0.8 }], 1)).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });

  it('[S3-005] Rerank Validation Empty Candidates > Why: Prevents rerank orchestration on invalid candidate lists', async () => {
    const service = new RerankService();

    await expect(service.rerankCandidates('qa', [], 1)).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });

  it('[S3-006] Rerank Validation Invalid topK > Why: Guards rerank execution from invalid shortlist cardinality', async () => {
    const service = new RerankService();

    await expect(service.rerankCandidates('qa', [{ id: '1', name: 'A', title: 'QA', score: 0.8 }], 0)).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });
});
