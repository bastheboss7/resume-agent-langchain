import type { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { loggingService } from '../services/LoggingService';

export function requestCorrelationMiddleware(req: Request, res: Response, next: NextFunction): void {
  const requestId = uuidv4();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);

  const startedAt = Date.now();

  res.on('finish', () => {
    loggingService.writeRequestLog({
      timestamp: new Date().toISOString(),
      requestId,
      endpoint: req.originalUrl || req.url,
      method: req.method as
        | 'GET'
        | 'POST'
        | 'PUT'
        | 'PATCH'
        | 'DELETE'
        | 'OPTIONS'
        | 'HEAD',
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
}
