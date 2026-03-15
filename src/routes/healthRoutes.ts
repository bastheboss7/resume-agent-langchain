import { Router } from 'express';

export const healthRoutes = Router();

healthRoutes.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'UP',
    service: 'resume-agent-langchain',
    version: 'v1',
    timestamp: new Date().toISOString(),
  });
});
