import { ResumeRepository } from '../../src/repositories/ResumeRepository';
import { EmbeddingService } from '../../src/services/EmbeddingService';
import { RerankService } from '../../src/services/RerankService';
import { LangChainSearchOrchestrator } from '../../src/services/orchestration/LangChainSearchOrchestrator';

describe('SearchService Sprint 3', () => {
  it('[S3-001A] Hybrid Fallback Metadata > Why: Ensures graceful degradation is explicit when one retrieval component fails', async () => {
    const embeddingService = {
      createEmbedding: jest.fn().mockRejectedValue(new Error('embedding down')),
    } as unknown as EmbeddingService;

    const repository = {
      searchBm25: jest.fn().mockResolvedValue([
        { id: 'cand-001', name: 'Ava', title: 'QA Engineer', score: 0.9 },
      ]),
      searchVector: jest.fn(),
    } as unknown as ResumeRepository;

    const rerankService = {
      rerankCandidates: jest.fn(),
    } as unknown as RerankService;

    const orchestrator = new LangChainSearchOrchestrator(embeddingService, repository, rerankService);
    const result = await orchestrator.hybridSearch('qa automation', 3);

    expect(result.strategy).toBe('hybrid');
    expect(result.degraded).toBe(true);
    expect(result.fallbacks).toContain('vector');
    expect(result.componentStatus.bm25).toBe('success');
    expect(result.componentStatus.vector).toBe('failed');
  });

  it('[S3-003A] Full Search Rerank Fallback > Why: Ensures full pipeline remains usable when rerank component fails', async () => {
    const embeddingService = {
      createEmbedding: jest.fn().mockResolvedValue({
        model: 'mistral-embed',
        dimensions: 3,
        embedding: [0.1, 0.2, 0.3],
      }),
    } as unknown as EmbeddingService;

    const repository = {
      searchBm25: jest.fn().mockResolvedValue([
        { id: 'cand-001', name: 'Ava', title: 'QA Engineer', score: 0.9 },
      ]),
      searchVector: jest.fn().mockResolvedValue([
        { id: 'cand-002', name: 'Karthik', title: 'SDET Lead', score: 0.95 },
      ]),
    } as unknown as ResumeRepository;

    const rerankService = {
      rerankCandidates: jest.fn().mockRejectedValue(new Error('rerank unavailable')),
    } as unknown as RerankService;

    const orchestrator = new LangChainSearchOrchestrator(embeddingService, repository, rerankService);
    const result = await orchestrator.fullSearch('qa automation', 3, { forceRerankFailure: true });

    expect(result.strategy).toBe('full');
    expect(result.degraded).toBe(true);
    expect(result.fallbacks).toContain('rerank');
    expect(result.componentStatus.rerank).toBe('failed');
    expect(result.candidates.length).toBeGreaterThan(0);
  });

  it('[S3-003B] Hybrid Hard Failure Contract > Why: Returns explicit unavailability error when both retrieval paths fail', async () => {
    const embeddingService = {
      createEmbedding: jest.fn().mockRejectedValue(new Error('embedding down')),
    } as unknown as EmbeddingService;

    const repository = {
      searchBm25: jest.fn().mockRejectedValue(new Error('bm25 down')),
      searchVector: jest.fn(),
    } as unknown as ResumeRepository;

    const rerankService = {
      rerankCandidates: jest.fn(),
    } as unknown as RerankService;

    const orchestrator = new LangChainSearchOrchestrator(embeddingService, repository, rerankService);

    await expect(orchestrator.hybridSearch('qa automation', 3)).rejects.toEqual(
      expect.objectContaining({
        code: 'SEARCH_UNAVAILABLE',
        statusCode: 503,
      }),
    );
  });

  it('[S3-003C] Rerank Service Fallback Contract > Why: Keeps rerank endpoint stable when provider is unavailable', async () => {
    const service = new LangChainSearchOrchestrator();
    const result = await service.rerankSearch('qa automation', [{ id: '1', name: 'A', title: 'QA', score: 0.8 }], 1);

    expect(result.strategy).toBe('rerank');
    expect(result.componentStatus.rerank).toBe('success');
    expect(result.candidates).toHaveLength(1);
  });
});
