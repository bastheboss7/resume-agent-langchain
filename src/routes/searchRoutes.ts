import { Router } from 'express';
import { HttpError } from '../errors/HttpError';
import { EmbeddingService } from '../services/EmbeddingService';
import { LangChainSearchOrchestrator } from '../services/orchestration/LangChainSearchOrchestrator';

export const searchRoutes = Router();

const embeddingService = new EmbeddingService();
const langChainSearchOrchestrator = new LangChainSearchOrchestrator();

searchRoutes.post('/embeddings', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const result = await embeddingService.createEmbedding(query);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.post('/search/vector', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const topK = Number(req.body?.topK ?? 5);
    const result = await langChainSearchOrchestrator.vectorSearch(query, topK);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.post('/search/bm25', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const topK = Number(req.body?.topK ?? 5);
    const result = await langChainSearchOrchestrator.bm25Search(query, topK);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.post('/search/hybrid', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const topK = Number(req.body?.topK ?? 5);
    const result = await langChainSearchOrchestrator.hybridSearch(query, topK);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.post('/search/rerank', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const topK = Number(req.body?.topK ?? 5);
    const candidates = Array.isArray(req.body?.candidates) ? req.body.candidates : [];
    const result = await langChainSearchOrchestrator.rerankSearch(query, candidates, topK);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.post('/search', async (req, res, next) => {
  try {
    const query = String(req.body?.query ?? '');
    const topK = Number(req.body?.topK ?? 5);
    const forceRerankFailure = Boolean(req.body?.forceRerankFailure ?? false);
    const result = await langChainSearchOrchestrator.fullSearch(query, topK, { forceRerankFailure });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

searchRoutes.use((_req, _res, next) => {
  next(new HttpError(404, 'NOT_FOUND', 'Route not found'));
});
