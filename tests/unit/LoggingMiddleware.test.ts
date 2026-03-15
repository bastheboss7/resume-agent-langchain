import type { Request, Response } from 'express';
import { requestCorrelationMiddleware } from '../../src/middleware/LoggingMiddleware';

describe('LoggingMiddleware', () => {
  it('[S1-001] Request Correlation ID > Why: Ensures every request is traceable for QA audits', () => {
    const req = { method: 'GET', url: '/v1/health', originalUrl: '/v1/health' } as Request;
    const setHeader = jest.fn();
    const on = jest.fn();
    const res = { setHeader, on, statusCode: 200 } as unknown as Response;
    const next = jest.fn();

    requestCorrelationMiddleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.requestId).toBeDefined();
    expect(setHeader).toHaveBeenCalledWith('X-Request-ID', req.requestId);
  });
});
