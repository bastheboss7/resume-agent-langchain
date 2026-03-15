import { HttpError } from '../errors/HttpError';
import { MistralEmbeddingProvider, type EmbeddingProvider, type EmbeddingResult } from '../providers/EmbeddingProvider';

export class EmbeddingService {
  constructor(private readonly provider: EmbeddingProvider = new MistralEmbeddingProvider()) {}

  async createEmbedding(query: string): Promise<EmbeddingResult> {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      throw new HttpError(400, 'VALIDATION_ERROR', 'query must be a non-empty string');
    }

    return this.provider.embed(normalizedQuery);
  }
}
