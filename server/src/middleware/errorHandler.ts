import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: err.issues[0]?.message || 'Invalid input provided.',
    });
    return;
  }

  const pgErr = err as { code?: string; constraint?: string; message?: string };
  if (pgErr?.code === '23505') {
    res.status(409).json({
      error: 'A record with this Email or Mobile Number is already registered.',
    });
    return;
  }

  console.error('[API Error]', err);
  res.status(500).json({
    error: 'Something went wrong on our server. Please try again.',
  });
}
