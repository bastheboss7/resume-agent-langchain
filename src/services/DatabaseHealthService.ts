import { ResumeRepository } from '../repositories/ResumeRepository';

export interface DatabaseHealthResult {
  status: 'UP' | 'DOWN';
  latencyMs: number;
}

export class DatabaseHealthService {
  constructor(private readonly repository: ResumeRepository = new ResumeRepository()) {}

  async check(): Promise<DatabaseHealthResult> {
    const latencyMs = await this.repository.ping();

    return {
      status: 'UP',
      latencyMs,
    };
  }
}
