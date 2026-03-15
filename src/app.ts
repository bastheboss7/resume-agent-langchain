import express from 'express';
import path from 'path';
import { globalErrorMiddleware } from './middleware/ErrorMiddleware';
import { requestCorrelationMiddleware } from './middleware/LoggingMiddleware';
import { databaseHealthRoutes } from './routes/databaseHealthRoutes';
import { healthRoutes } from './routes/healthRoutes';
import { searchRoutes } from './routes/searchRoutes';

export const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(requestCorrelationMiddleware);
app.use(express.static(path.resolve(process.cwd(), 'public')));
app.use('/docs', express.static(path.resolve(process.cwd(), 'docs')));

app.get('/', (_req, res) => {
  res.status(200).sendFile(path.resolve(process.cwd(), 'public', 'index.html'));
});

app.use('/v1', healthRoutes);
app.use('/v1', databaseHealthRoutes);
app.use('/v1', searchRoutes);
app.use(globalErrorMiddleware);
