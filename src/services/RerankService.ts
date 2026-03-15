import { HttpError } from '../errors/HttpError';
import type { Candidate } from '../repositories/ResumeRepository';
import { GroqRerankProvider, type RerankProvider } from '../providers/RerankProvider';

export interface RerankServiceResult {
  model: string;
  candidates: Candidate[];
}

export class RerankService {
  constructor(private readonly provider: RerankProvider = new GroqRerankProvider()) {}

  async rerankCandidates(query: string, candidates: Candidate[], topK: number): Promise<RerankServiceResult> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
    }

    if (!Array.isArray(candidates) || candidates.length === 0) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'candidates must be a non-empty array');
    }

    if (!Number.isInteger(topK) || topK < 1 || topK > 20) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'topK must be an integer between 1 and 20');
    }

    const reranked = await this.provider.rerank(normalizedQuery, candidates);

    return {
      model: reranked.model,
      candidates: reranked.candidates.slice(0, topK),
    };
  }
}
