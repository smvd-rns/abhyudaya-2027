import type { NextFunction, Request, Response } from 'express';
import { store } from '../config/redis.js';

export function rateLimit(options: {
  prefix: string;
  windowSeconds: number;
  maxRequests: number;
  keyFn?: (req: Request) => string;
}) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const identifier = options.keyFn ? options.keyFn(req) : req.ip || 'unknown';
      const key = `rl:${options.prefix}:${identifier}`;
      const count = await store.incrWithTtl(key, options.windowSeconds);

      if (count > options.maxRequests) {
        res.status(429).json({
          error: 'Too many requests. Please wait a moment and try again.',
        });
        return;
      }
      next();
    } catch {
      // Never block valid traffic if rate-limit store hiccups briefly
      next();
    }
  };
}
