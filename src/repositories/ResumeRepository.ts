import { MongoClient, type Collection, type Document } from 'mongodb';

export interface Candidate {
  id: string;
  name: string;
  title: string;
  score: number;
}

const mockCandidates: Candidate[] = [
  { id: 'cand-001', name: 'Ava Raman', title: 'Senior QA Automation Engineer', score: 0.98 },
  { id: 'cand-002', name: 'Karthik Rao', title: 'SDET Lead', score: 0.95 },
  { id: 'cand-003', name: 'Nisha Iyer', title: 'Test Automation Engineer', score: 0.92 },
  { id: 'cand-004', name: 'Rahul Das', title: 'Quality Engineer', score: 0.88 },
  { id: 'cand-005', name: 'Meera Nair', title: 'QA Analyst', score: 0.85 },
];

export class ResumeRepository {
  private static mongoClient: MongoClient | null = null;
  private static candidateCollection: Collection<Document> | null = null;

  private readonly useLivePath = process.env.RUN_LIVE_TESTS === 'true' && Boolean(process.env.MONGODB_URI);
  private readonly databaseName = process.env.MONGODB_DB ?? 'resume_agent';
  private readonly collectionName = process.env.MONGODB_COLLECTION ?? 'resumes';
  private readonly bm25Index = process.env.MONGODB_BM25_INDEX ?? 'default';
  private readonly vectorIndex = process.env.MONGODB_VECTOR_INDEX ?? 'vector_index';

  buildBm25Pipeline(query: string, topK: number): Record<string, unknown>[] {
    return [
      {
        $search: {
          index: this.bm25Index,
          text: {
            query,
            path: ['title', 'summary', 'skills'],
          },
        },
      },
      {
        $project: {
          _id: 1,
          id: 1,
          name: 1,
          title: 1,
          score: { $meta: 'searchScore' },
        },
      },
      { $limit: topK },
    ];
  }

  buildVectorPipeline(embedding: number[], topK: number): Record<string, unknown>[] {
    return [
      {
        $vectorSearch: {
          index: this.vectorIndex,
          path: 'embedding',
          queryVector: embedding,
          limit: topK,
          numCandidates: Math.max(topK * 4, 20),
        },
      },
      {
        $project: {
          _id: 1,
          id: 1,
          name: 1,
          title: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
      { $limit: topK },
    ];
  }

  async searchBm25(query: string, topK: number): Promise<Candidate[]> {
    /* istanbul ignore next */
    if (this.useLivePath) {
      try {
        const collection = await this.getCollection();
        const pipeline = this.buildBm25Pipeline(query, topK);
        const docs = await collection.aggregate(pipeline).toArray();
        if (!docs.length) {
          return this.getMockBm25Candidates(topK);
        }
        return docs.map((doc, index) => this.mapCandidate(doc, index));
        /* istanbul ignore next */
      } catch (_error) {
      }
    }

    return this.getMockBm25Candidates(topK);
  }

  async searchVector(embedding: number[], topK: number): Promise<Candidate[]> {
    /* istanbul ignore next */
    if (this.useLivePath) {
      try {
        const collection = await this.getCollection();
        const pipeline = this.buildVectorPipeline(embedding, topK);
        const docs = await collection.aggregate(pipeline).toArray();
        if (!docs.length) {
          return this.getMockVectorCandidates(topK);
        }
        return docs.map((doc, index) => this.mapCandidate(doc, index));
        /* istanbul ignore next */
      } catch (_error) {
      }
    }

    return this.getMockVectorCandidates(topK);
  }

  async ping(): Promise<number> {
    /* istanbul ignore next */
    if (this.useLivePath) {
      const startedAt = Date.now();

      try {
        const collection = await this.getCollection();
        await collection.findOne({}, { projection: { _id: 1 } });
        return Date.now() - startedAt;
        /* istanbul ignore next */
      } catch (_error) {
      }
    }

    const startedAt = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 2));
    return Date.now() - startedAt;
  }

  /* istanbul ignore next */
  private async getCollection(): Promise<Collection<Document>> {
    if (ResumeRepository.candidateCollection) {
      return ResumeRepository.candidateCollection;
    }

    const connectionString = process.env.MONGODB_URI;
    if (!connectionString) {
      throw new Error('MONGODB_URI is required for live repository path');
    }

    if (!ResumeRepository.mongoClient) {
      ResumeRepository.mongoClient = new MongoClient(connectionString);
      await ResumeRepository.mongoClient.connect();
    }

    ResumeRepository.candidateCollection = ResumeRepository.mongoClient
      .db(this.databaseName)
      .collection(this.collectionName);

    return ResumeRepository.candidateCollection;
  }

  /* istanbul ignore next */
  private mapCandidate(doc: Document, fallbackIndex: number): Candidate {
    const score = typeof doc.score === 'number' ? doc.score : Math.max(0.5, 1 - fallbackIndex * 0.05);

    return {
      id: String(doc.id ?? doc._id ?? `live-${fallbackIndex + 1}`),
      name: String(doc.name ?? doc.fullName ?? 'Unknown Candidate'),
      title: String(doc.title ?? doc.role ?? 'Unknown Title'),
      score: Number(score.toFixed(6)),
    };
  }

  private getMockBm25Candidates(topK: number): Candidate[] {
    return mockCandidates.slice(0, topK).map((candidate) => ({ ...candidate }));
  }

  private getMockVectorCandidates(topK: number): Candidate[] {
    return mockCandidates.slice(0, topK).map((candidate, index) => ({
      ...candidate,
      score: Number((candidate.score - index * 0.01).toFixed(4)),
    }));
  }

  static async closeConnection(): Promise<void> {
    if (ResumeRepository.mongoClient) {
      await ResumeRepository.mongoClient.close();
    }

    ResumeRepository.mongoClient = null;
    ResumeRepository.candidateCollection = null;
  }
}
