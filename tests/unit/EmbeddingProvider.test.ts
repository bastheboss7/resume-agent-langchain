import { MistralEmbeddingProvider } from '../../src/providers/EmbeddingProvider';

describe('MistralEmbeddingProvider', () => {
  it('[S2-015] Provider Deterministic Shape > Why: Keeps embedding adapter output stable for retrieval contracts', async () => {
    const provider = new MistralEmbeddingProvider();
    const result = await provider.embed('qa automation engineer');

    expect(result.model).toBeDefined();
    expect(result.dimensions).toBeGreaterThan(0);
    expect(result.embedding).toHaveLength(result.dimensions);
  });
});
