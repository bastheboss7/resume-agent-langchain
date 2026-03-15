import { ResumeRepository } from '../../src/repositories/ResumeRepository';

describe('ResumeRepository', () => {
  it('[S2-002] Retrieval Pipelines Contract > Why: Validates BM25 and vector pipelines are built with required query and topK controls', () => {
    const repository = new ResumeRepository();

    const bm25Pipeline = repository.buildBm25Pipeline('qa automation', 3);
    const vectorPipeline = repository.buildVectorPipeline([0.1, 0.2, 0.3], 3);

    expect(bm25Pipeline[0]).toEqual(
      expect.objectContaining({
        $search: expect.objectContaining({
          text: expect.objectContaining({ query: 'qa automation' }),
        }),
      }),
    );
    expect(bm25Pipeline).toContainEqual({ $limit: 3 });

    expect(vectorPipeline[0]).toEqual(
      expect.objectContaining({
        $vectorSearch: expect.objectContaining({
          queryVector: [0.1, 0.2, 0.3],
          limit: 3,
        }),
      }),
    );
    expect(vectorPipeline).toContainEqual({ $limit: 3 });
  });
});
