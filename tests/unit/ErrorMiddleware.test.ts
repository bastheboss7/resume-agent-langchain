import type { NextFunction, Request, Response } from 'express';
import { globalErrorMiddleware } from '../../src/middleware/ErrorMiddleware';

describe('ErrorMiddleware', () => {
  it('[S1-005] Error Contract with Error Instance > Why: Preserves safe and traceable failure responses for operators', () => {
    const req = { requestId: 'req-err-1' } as Request;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;

    globalErrorMiddleware(new Error('boom'), req, res, jest.fn() as NextFunction);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'boom',
      requestId: 'req-err-1',
    });
  });

  it('[S1-006] Error Contract with Unknown Error > Why: Ensures deterministic fallback message for non-standard failures', () => {
    const req = {} as Request;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;

    globalErrorMiddleware('bad', req, res, jest.fn() as NextFunction);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Unhandled error',
      requestId: 'unknown',
    });
  });
});
