import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors/HttpError';

export function globalErrorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const requestId = req.requestId ?? 'unknown';
  const message = err instanceof Error ? err.message : 'Unhandled error';

  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      requestId,
    });

    return;
  }

  res.status(500).json({
    code: 'INTERNAL_SERVER_ERROR',
    message,
    requestId,
  });
}
