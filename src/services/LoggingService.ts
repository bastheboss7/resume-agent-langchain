type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'OPTIONS' | 'HEAD';

export interface RequestLogEntry {
  timestamp: string;
  requestId: string;
  endpoint: string;
  method: HttpMethod;
  statusCode: number;
  durationMs: number;
}

export class LoggingService {
  createRequestLog(entry: RequestLogEntry): string {
    return JSON.stringify(entry);
  }

  writeRequestLog(entry: RequestLogEntry): void {
    const payload = this.createRequestLog(entry);
    console.log(payload);
  }
}

export const loggingService = new LoggingService();
