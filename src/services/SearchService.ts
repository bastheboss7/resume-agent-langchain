import type { Candidate } from '../repositories/ResumeRepository';

export interface SearchResponse {
  strategy: 'vector' | 'bm25';
  topK: number;
  candidates: Candidate[];
}

export type ComponentStatus = 'success' | 'failed' | 'skipped';

export interface SearchExecutionMetadata {
  degraded: boolean;
  fallbacks: string[];
  componentStatus: {
    bm25: ComponentStatus;
    vector: ComponentStatus;
    rerank: ComponentStatus;
  };
}

export interface HybridSearchResponse extends SearchExecutionMetadata {
  strategy: 'hybrid';
  topK: number;
  candidates: Candidate[];
}

export interface RerankResponse extends SearchExecutionMetadata {
  strategy: 'rerank';
  topK: number;
  model: string | null;
  candidates: Candidate[];
}

export interface FullSearchResponse extends SearchExecutionMetadata {
  strategy: 'full';
  topK: number;
  model: string | null;
  candidates: Candidate[];
}

export interface FullSearchOptions {
  forceRerankFailure?: boolean;
}
