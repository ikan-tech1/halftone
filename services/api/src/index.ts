/**
 * Halftone API — Hono on Cloudflare Workers
 *
 * Routes:
 *   GET  /health
 *   GET  /search?q=...
 *   GET  /cards/:track_id
 *   GET  /recommendations?userId=...
 *   GET  /recommendations/:rec_id/why
 *   POST /adventure
 *   GET  /concerts?userId=...&lat=...&lng=...
 *   GET  /lyrics/:track_id
 *   POST /lyrics/:track_id/qa
 *   GET  /dj/ws  (WebSocket upgrade → DJSession Durable Object)
 *   POST /agents/cratedigger
 *   POST /agents/release-radar
 *   GET  /admin/cost  (internal)
 *
 * Durable Objects: DJSession (per-user DJ session)
 * Cron: daily cost report at midnight UTC
 *
 * See ARCHITECTURE.md §4, 7.2
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { timing } from 'hono/timing';
import { getCostDashboard, runDailyCostReport } from './handlers/cost-monitor';
import adventureRouter from './routes/adventure';
import cratediggerRouter from './routes/agents/cratedigger';
import releaseRadarRouter from './routes/agents/release-radar';
import cardsRouter from './routes/cards';
import concertsRouter from './routes/concerts';
import { DJSession } from './routes/dj/DJSession';
import djWsRouter from './routes/dj/ws';
import lyricsRouter from './routes/lyrics';
import recommendationsRouter from './routes/recommendations';
import searchRouter from './routes/search';

// Re-export Durable Object for wrangler to pick up
export { DJSession };

// ---------------------------------------------------------------------------
// Environment type
// ---------------------------------------------------------------------------

export interface Env {
  // Cloudflare bindings
  KV: KVNamespace;
  R2: R2Bucket;
  DJ_SESSION: DurableObjectNamespace;

  // Secrets (set via wrangler secret put)
  ANTHROPIC_API_KEY: string;
  OPENROUTER_API_KEY: string;
  OPENROUTER_BASE_URL: string;
  OPENROUTER_MODEL_OWL_ALPHA: string;
  DATABASE_URL: string;
  ELEVENLABS_API_KEY: string;
  SLACK_WEBHOOK_URL?: string;
  MEILISEARCH_URL?: string;
  MEILISEARCH_KEY?: string;
  MODAL_API_URL?: string;
  MODAL_API_TOKEN?: string;

  // Vars
  ENVIRONMENT: string;
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const app = new Hono<{ Bindings: Env }>();

// Middleware
app.use('*', timing());
app.use('*', logger());
app.use(
  '*',
  cors({
    origin: [
      'https://halftone.fm',
      'https://gethalftone.app',
      'https://eashan-radio.vercel.app',
      'http://localhost:5173',
      'http://localhost:1420',
    ],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// Health check
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    env: c.env.ENVIRONMENT,
    ts: new Date().toISOString(),
  });
});

// Route registration
app.route('/search', searchRouter);
app.route('/cards', cardsRouter);
app.route('/recommendations', recommendationsRouter);
app.route('/adventure', adventureRouter);
app.route('/concerts', concertsRouter);
app.route('/lyrics', lyricsRouter);
app.route('/dj', djWsRouter);
app.route('/agents/cratedigger', cratediggerRouter);
app.route('/agents/release-radar', releaseRadarRouter);

// Admin — internal only; protect with IP allowlist or shared secret in prod
app.get('/admin/cost', async (c) => {
  const days = await getCostDashboard(c.env);
  return c.json({ days });
});

// 404 catch-all
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error('Unhandled error:', err);
  return c.json({ error: 'Internal server error' }, 500);
});

// ---------------------------------------------------------------------------
// Cloudflare Workers export
// ---------------------------------------------------------------------------

export default {
  fetch: app.fetch.bind(app),

  // Cron trigger — runs at midnight UTC
  // Configure in wrangler.toml: [[triggers]] crons = ["0 0 * * *"]
  async scheduled(
    _controller: ScheduledController,
    env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    await runDailyCostReport(env);
  },
};
