import { HttpError } from '../../src/errors/HttpError';
import type { EmbeddingResult } from '../../src/providers/EmbeddingProvider';
import { ResumeRepository } from '../../src/repositories/ResumeRepository';
import { EmbeddingService } from '../../src/services/EmbeddingService';
import { RerankService } from '../../src/services/RerankService';
import { LangChainSearchOrchestrator } from '../../src/services/orchestration/LangChainSearchOrchestrator';

describe('SearchService', () => {
  it('[S2-011] Vector Search Service Contract > Why: Guarantees vector strategy returns expected topK envelope', async () => {
    const embeddingService = {
      createEmbedding: jest.fn().mockResolvedValue({ embedding: [0.1, 0.2, 0.3] } as EmbeddingResult),
    } as unknown as EmbeddingService;

    const repository = {
      searchVector: jest.fn().mockResolvedValue([{ id: 'cand-001', name: 'Ava', title: 'SDET', score: 0.9 }]),
      searchBm25: jest.fn(),
    } as unknown as ResumeRepository;

    const rerankService = {
      rerankCandidates: jest.fn(),
    } as unknown as RerankService;

    const service = new LangChainSearchOrchestrator(embeddingService, repository, rerankService);
    const result = await service.vectorSearch('qa automation', 1);

    expect(result.strategy).toBe('vector');
    expect(result.topK).toBe(1);
    expect(result.candidates).toHaveLength(1);
  });

  it('[S2-012] BM25 Search Service Contract > Why: Guarantees lexical path remains independently executable for graceful fallback', async () => {
    const embeddingService = {
      createEmbedding: jest.fn(),
    } as unknown as EmbeddingService;

    const repository = {
      searchVector: jest.fn(),
      searchBm25: jest.fn().mockResolvedValue([{ id: 'cand-002', name: 'Karthik', title: 'QA', score: 0.88 }]),
    } as unknown as ResumeRepository;

    const rerankService = {
      rerankCandidates: jest.fn(),
    } as unknown as RerankService;

    const service = new LangChainSearchOrchestrator(embeddingService, repository, rerankService);
    const result = await service.bm25Search('qa automation', 1);

    expect(result.strategy).toBe('bm25');
    expect(result.topK).toBe(1);
    expect(result.candidates).toHaveLength(1);
  });

  it('[S2-013] Search Validation Error on topK > Why: Protects retrieval pipeline from invalid topK fanout values', async () => {
    const service = new LangChainSearchOrchestrator();

    await expect(service.vectorSearch('qa automation', 0)).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });

  it('[S2-014] Search Validation Error on Query > Why: Prevents empty queries from generating ambiguous retrieval results', async () => {
    const service = new LangChainSearchOrchestrator();

    await expect(service.bm25Search('   ', 3)).rejects.toEqual(
      expect.objectContaining({
        code: 'VALIDATION_ERROR',
        statusCode: 400,
      }),
    );
  });
});
