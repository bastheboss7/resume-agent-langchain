import { EmbeddingService } from '../../src/services/EmbeddingService';
import type { EmbeddingProvider } from '../../src/providers/EmbeddingProvider';

describe('EmbeddingService', () => {
  it('[S2-001] Embedding Dimensions Contract > Why: Ensures embedding outputs are deterministic and dimension-safe for retrieval', async () => {
    const provider: EmbeddingProvider = {
      embed: jest.fn().mockResolvedValue({
        model: 'mistral-embed',
        dimensions: 4,
        embedding: [0.11, 0.22, 0.33, 0.44],
      }),
    };

    const service = new EmbeddingService(provider);
    const result = await service.createEmbedding('senior node engineer');

    expect(result.model).toBe('mistral-embed');
    expect(result.dimensions).toBe(4);
    expect(result.embedding).toHaveLength(result.dimensions);
  });
});
