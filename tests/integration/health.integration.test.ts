import request from 'supertest';
import { app } from '../../src/app';

describe('Health API', () => {
  it('[S1-003] Health Contract > Why: Confirms operators can reliably verify service availability', async () => {
    const response = await request(app).get('/v1/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('UP');
    expect(response.headers['x-request-id']).toBeDefined();
  });

  it('[S1-004] Log-Header Correlation > Why: Guarantees response correlation ID matches observability logs', async () => {
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {
      return;
    });

    const response = await request(app).get('/v1/health');

    const requestId = response.headers['x-request-id'];
    expect(requestId).toBeDefined();

    const lastCall = logSpy.mock.calls.at(-1);
    expect(lastCall).toBeDefined();

    const logPayload = JSON.parse(String(lastCall?.[0])) as { requestId?: string };
    expect(logPayload.requestId).toBe(requestId);

    logSpy.mockRestore();
  });
});
