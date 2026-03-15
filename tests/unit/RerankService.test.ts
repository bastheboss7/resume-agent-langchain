import type { Candidate } from '../../src/repositories/ResumeRepository';
import type { RerankProvider } from '../../src/providers/RerankProvider';
import { RerankService } from '../../src/services/RerankService';

describe('RerankService', () => {
  it('[S3-002A] Rerank Service Contract > Why: Ensures reranking returns semantically ordered shortlist with model metadata', async () => {
    const provider: RerankProvider = {
      rerank: jest.fn().mockResolvedValue({
        model: 'llama-3.1-8b-instant',
        candidates: [
          { id: 'cand-002', name: 'Karthik', title: 'SDET Lead', score: 0.95 },
          { id: 'cand-001', name: 'Ava', title: 'QA Engineer', score: 0.9 },
        ],
      }),
    };

    const service = new RerankService(provider);
    const inputCandidates: Candidate[] = [
      { id: 'cand-001', name: 'Ava', title: 'QA Engineer', score: 0.9 },
      { id: 'cand-002', name: 'Karthik', title: 'SDET Lead', score: 0.95 },
    ];

    const result = await service.rerankCandidates('qa automation', inputCandidates, 2);

    expect(result.model).toBe('llama-3.1-8b-instant');
    expect(result.candidates).toHaveLength(2);
    expect(result.candidates[0].id).toBe('cand-002');
  });
});
