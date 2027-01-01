import { Router } from 'express';
import { query } from '../config/db.js';
import { store } from '../config/redis.js';

export const healthRouter = Router();

healthRouter.get('/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    const redisOk = await store.ping();
    res.json({
      status: 'ok',
      db: 'connected',
      store: redisOk ? 'connected' : 'degraded',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      message: err instanceof Error ? err.message : 'Service unavailable',
    });
  }
});
