import type { Request, Response } from 'express';
import { requestCorrelationMiddleware } from '../../src/middleware/LoggingMiddleware';

describe('LoggingMiddleware Branches', () => {
  it('[S1-007] URL Fallback Branch > Why: Keeps logs stable even when originalUrl is unavailable', () => {
    const req = { method: 'GET', url: '/v1/health' } as Request;
    const setHeader = jest.fn();
    const handlers: Record<string, () => void> = {};

    const res = {
      setHeader,
      on: jest.fn((event: string, callback: () => void) => {
        handlers[event] = callback;
      }),
      statusCode: 200,
    } as unknown as Response;

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {
      return;
    });

    requestCorrelationMiddleware(req, res, jest.fn());
    handlers.finish?.();

    const lastCall = logSpy.mock.calls.at(-1);
    expect(lastCall).toBeDefined();

    const logPayload = JSON.parse(String(lastCall?.[0])) as { endpoint?: string };
    expect(logPayload.endpoint).toBe('/v1/health');

    logSpy.mockRestore();
  });
});
