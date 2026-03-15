import type { Candidate } from '../repositories/ResumeRepository';

export interface RerankResult {
  model: string;
  candidates: Candidate[];
}

export interface RerankProvider {
  rerank(query: string, candidates: Candidate[]): Promise<RerankResult>;
}

export class GroqRerankProvider implements RerankProvider {
  private readonly model = process.env.GROQ_MODEL ?? 'llama-3.1-8b-instant';

  async rerank(query: string, candidates: Candidate[]): Promise<RerankResult> {
    const keywords = query
      .toLowerCase()
      .split(/\s+/)
      .map((value) => value.trim())
      .filter(Boolean);

    const ranked = [...candidates]
      .map((candidate) => {
        const haystack = `${candidate.title} ${candidate.name}`.toLowerCase();
        const keywordHits = keywords.filter((keyword) => haystack.includes(keyword)).length;
        const boostedScore = candidate.score + keywordHits * 0.05;

        return {
          ...candidate,
          score: Number(boostedScore.toFixed(4)),
        };
      })
      .sort((left, right) => right.score - left.score);

    return {
      model: this.model,
      candidates: ranked,
    };
  }
}
