import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { healthRouter } from './routes/health.js';
import { authRouter } from './routes/auth.js';
import { passRouter } from './routes/pass.js';
import { scannerRouter } from './routes/scanner.js';
import { adminRouter } from './routes/admin.js';
import { gitaRouter } from './routes/gita.js';
import { analyticsRouter } from './routes/analytics.js';
import { errorHandler } from './middleware/errorHandler.js';
import { ensureReferralSchemaAndBackfill } from './services/referralService.js';
import { ensureGitaSchema } from './services/gitaService.js';
import { ensureAnalyticsSchema } from './services/analyticsService.js';

const app = express();

app.set('trust proxy', env.trustProxy);
app.use(helmet());
app.use(compression());
app.use(
  cors({
    origin: env.frontendOrigin.split(',').map((s) => s.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/pass', passRouter);
app.use('/api/scanner', scannerRouter);
app.use('/api/admin', adminRouter);
app.use('/api/gita', gitaRouter);
app.use('/api/analytics', analyticsRouter);

app.use(errorHandler);

const server = app.listen(env.port, '127.0.0.1', () => {
  console.log(`Abhyudaya API running on 127.0.0.1:${env.port} (${env.nodeEnv})`);
  ensureReferralSchemaAndBackfill().catch((err) => {
    console.warn('[Referral Backfill Note]', err instanceof Error ? err.message : err);
  });
  ensureGitaSchema().catch((err) => {
    console.warn('[Gita Schema Note]', err instanceof Error ? err.message : err);
  });
  ensureAnalyticsSchema().catch((err) => {
    console.warn('[Analytics Schema Note]', err instanceof Error ? err.message : err);
  });
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 8000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
