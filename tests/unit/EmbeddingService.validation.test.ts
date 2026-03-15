import { HttpError } from '../../src/errors/HttpError';
import { EmbeddingService } from '../../src/services/EmbeddingService';

describe('EmbeddingService Validation', () => {
  it('[S2-016] Embedding Validation Error > Why: Rejects empty query inputs with deterministic validation semantics', async () => {
    const service = new EmbeddingService();

    await expect(service.createEmbedding('   ')).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });
});
