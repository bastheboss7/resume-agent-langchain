import { RunnableLambda, RunnableParallel, RunnableSequence } from '@langchain/core/runnables';
import { HttpError } from '../../errors/HttpError';
import { ResumeRepository, type Candidate } from '../../repositories/ResumeRepository';
import { EmbeddingService } from '../EmbeddingService';
import { RerankService } from '../RerankService';
import type {
  FullSearchOptions,
  FullSearchResponse,
  HybridSearchResponse,
  RerankResponse,
  SearchResponse,
} from '../SearchService';

type RetrievalBranchResult = {
  status: 'success' | 'failed';
  candidates: Candidate[];
};

type NormalizedInput = {
  query: string;
  topK: number;
  forceRerankFailure: boolean;
};

type HybridContext = NormalizedInput & {
  hybrid: HybridSearchResponse;
};

export class LangChainSearchOrchestrator {
  constructor(
    private readonly embeddingService: EmbeddingService = new EmbeddingService(),
    private readonly repository: ResumeRepository = new ResumeRepository(),
    private readonly rerankService: RerankService = new RerankService(),
  ) {}

  async vectorSearch(query: string, topK: number): Promise<SearchResponse> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
    }

    const validatedTopK = this.validateTopK(topK);
    const embeddingResult = await this.embeddingService.createEmbedding(normalizedQuery);
    const candidates = await this.repository.searchVector(embeddingResult.embedding, validatedTopK);

    return {
      strategy: 'vector',
      topK: validatedTopK,
      candidates,
    };
  }

  async bm25Search(query: string, topK: number): Promise<SearchResponse> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
    }

    const validatedTopK = this.validateTopK(topK);
    const candidates = await this.repository.searchBm25(normalizedQuery, validatedTopK);

    return {
      strategy: 'bm25',
      topK: validatedTopK,
      candidates,
    };
  }

  async rerankSearch(query: string, candidates: Candidate[], topK: number): Promise<RerankResponse> {
    const validatedTopK = this.validateTopK(topK);
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
    }

    if (!Array.isArray(candidates) || candidates.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'candidates must be a non-empty array');
    }

    const componentStatus: RerankResponse['componentStatus'] = {
      bm25: 'skipped',
      vector: 'skipped',
      rerank: 'skipped',
    };

    try {
      const reranked = await this.rerankService.rerankCandidates(normalizedQuery, candidates, validatedTopK);
      componentStatus.rerank = 'success';

      return {
        strategy: 'rerank',
        topK: validatedTopK,
        model: reranked.model,
        candidates: reranked.candidates,
        degraded: false,
        fallbacks: [],
        componentStatus,
      };
    } catch (_error) {
      componentStatus.rerank = 'failed';

      return {
        strategy: 'rerank',
        topK: validatedTopK,
        model: null,
        candidates: candidates.slice(0, validatedTopK),
        degraded: true,
        fallbacks: ['rerank'],
        componentStatus,
      };
    }
  }

  async hybridSearch(query: string, topK: number): Promise<HybridSearchResponse> {
    const normalizeInput = RunnableLambda.from(async (rawInput: { query: string; topK: number }) => {
      const normalizedQuery = rawInput.query.trim();
      if (!normalizedQuery) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
      }

      const validatedTopK = this.validateTopK(rawInput.topK);

      return {
        query: normalizedQuery,
        topK: validatedTopK,
      };
    });

    const retrieveInParallel = RunnableParallel.from({
      bm25: RunnableLambda.from(async (input: { query: string; topK: number }): Promise<RetrievalBranchResult> => {
        try {
          const candidates = await this.repository.searchBm25(input.query, input.topK);
          return { status: 'success', candidates };
        } catch (_error) {
          return { status: 'failed', candidates: [] };
        }
      }),
      vector: RunnableLambda.from(async (input: { query: string; topK: number }): Promise<RetrievalBranchResult> => {
        try {
          const embedding = await this.embeddingService.createEmbedding(input.query);
          const candidates = await this.repository.searchVector(embedding.embedding, input.topK);
          return { status: 'success', candidates };
        } catch (_error) {
          return { status: 'failed', candidates: [] };
        }
      }),
    });

    const buildHybridResponse = RunnableLambda.from(
      async (input: { query: string; topK: number }): Promise<HybridSearchResponse> => {
        const parallelResult = await retrieveInParallel.invoke(input);
        const fallbacks: string[] = [];

        if (parallelResult.bm25.status === 'failed') {
          fallbacks.push('bm25');
        }
        if (parallelResult.vector.status === 'failed') {
          fallbacks.push('vector');
        }

        if (parallelResult.bm25.status === 'failed' && parallelResult.vector.status === 'failed') {
          throw new HttpError(503, 'SEARCH_UNAVAILABLE', 'Both bm25 and vector retrieval failed');
        }

        const fusedCandidates = this.rrfMerge(
          parallelResult.bm25.candidates,
          parallelResult.vector.candidates,
          input.topK,
        );

        return {
          strategy: 'hybrid',
          topK: input.topK,
          candidates: fusedCandidates,
          degraded: fallbacks.length > 0,
          fallbacks,
          componentStatus: {
            bm25: parallelResult.bm25.status,
            vector: parallelResult.vector.status,
            rerank: 'skipped',
          },
        };
      },
    );

    const pipeline = RunnableSequence.from([normalizeInput, buildHybridResponse]);

    return pipeline.invoke({ query, topK });
  }

  async fullSearch(query: string, topK: number, options: FullSearchOptions = {}): Promise<FullSearchResponse> {
    const normalizeInput = RunnableLambda.from(async (rawInput: { query: string; topK: number; forceRerankFailure?: boolean }) => {
      const normalizedQuery = rawInput.query.trim();
      if (!normalizedQuery) {
        throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
      }

      const validatedTopK = this.validateTopK(rawInput.topK);

      return {
        query: normalizedQuery,
        topK: validatedTopK,
        forceRerankFailure: Boolean(rawInput.forceRerankFailure ?? false),
      } satisfies NormalizedInput;
    });

    const buildHybridContext = RunnableLambda.from(async (input: NormalizedInput): Promise<HybridContext> => {
      const hybrid = await this.hybridSearch(input.query, input.topK);
      return { ...input, hybrid };
    });

    const applyRerank = RunnableLambda.from(async (context: HybridContext): Promise<FullSearchResponse> => {
      try {
        if (context.forceRerankFailure) {
          throw new Error('Forced rerank degradation');
        }

        const reranked = await this.rerankService.rerankCandidates(
          context.query,
          context.hybrid.candidates,
          context.topK,
        );

        return {
          strategy: 'full',
          topK: context.topK,
          model: reranked.model,
          candidates: reranked.candidates,
          degraded: context.hybrid.degraded,
          fallbacks: context.hybrid.fallbacks,
          componentStatus: {
            ...context.hybrid.componentStatus,
            rerank: 'success',
          },
        };
      } catch (_error) {
        return {
          strategy: 'full',
          topK: context.topK,
          model: null,
          candidates: context.hybrid.candidates,
          degraded: true,
          fallbacks: [...context.hybrid.fallbacks, 'rerank'],
          componentStatus: {
            ...context.hybrid.componentStatus,
            rerank: 'failed',
          },
        };
      }
    });

    const pipeline = RunnableSequence.from([normalizeInput, buildHybridContext, applyRerank]);

    return pipeline.invoke({
      query,
      topK,
      forceRerankFailure: options.forceRerankFailure,
    });
  }

  private rrfMerge(bm25Candidates: Candidate[], vectorCandidates: Candidate[], topK: number): Candidate[] {
    const k = 60;
    const scoreById = new Map<string, number>();
    const candidateById = new Map<string, Candidate>();

    bm25Candidates.forEach((candidate, index) => {
      const score = 1 / (k + index + 1);
      scoreById.set(candidate.id, (scoreById.get(candidate.id) ?? 0) + score);
      candidateById.set(candidate.id, candidate);
    });

    vectorCandidates.forEach((candidate, index) => {
      const score = 1 / (k + index + 1);
      scoreById.set(candidate.id, (scoreById.get(candidate.id) ?? 0) + score);
      candidateById.set(candidate.id, candidate);
    });

    return [...scoreById.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, topK)
      .map(([candidateId, score]) => {
        const candidate = candidateById.get(candidateId)!;

        return {
          ...candidate,
          score: Number(score.toFixed(6)),
        };
      });
  }

  private validateTopK(topK: number): number {
    if (!Number.isInteger(topK) || topK < 1 || topK > 20) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'topK must be an integer between 1 and 20');
    }

    return topK;
  }
}
