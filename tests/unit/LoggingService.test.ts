import { LoggingService } from '../../src/services/LoggingService';

describe('LoggingService', () => {
  it('[S1-002] Structured Log Schema > Why: Preserves deterministic, machine-parseable audit evidence', () => {
    const service = new LoggingService();

    const payload = service.createRequestLog({
      timestamp: new Date().toISOString(),
      requestId: 'req-123',
      endpoint: '/v1/health',
      method: 'GET',
      statusCode: 200,
      durationMs: 10,
    });

    const parsed = JSON.parse(payload) as Record<string, unknown>;

    expect(parsed.requestId).toBe('req-123');
    expect(parsed.method).toBe('GET');
    expect(parsed.endpoint).toBe('/v1/health');
    expect(parsed.statusCode).toBe(200);
  });
});
