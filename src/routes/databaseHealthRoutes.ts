import { Router } from 'express';
import { DatabaseHealthService } from '../services/DatabaseHealthService';

export const databaseHealthRoutes = Router();
const databaseHealthService = new DatabaseHealthService();

databaseHealthRoutes.get('/health/db', async (_req, res, next) => {
  try {
    const result = await databaseHealthService.check();
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});
