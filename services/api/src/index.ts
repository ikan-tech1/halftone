/**
 * Halftone API — Hono on Cloudflare Workers
 *
 * Routes:
 *   GET  /health
 *   GET  /search?q=...
 *   GET  /cards/:track_id
 *   POST /explain                       (AI-1 explainability panel)
 *   POST /playlist/title                (AI-3 playlist titler)
 *   POST /playlist/cover                (AI-3 playlist cover proposals)
 *   GET  /recommendations?userId=...
 *   GET  /recommendations/:rec_id/why
 *   POST /adventure                     (AI-5 Sonic Adventures)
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
import { requireAdmin, requireAuth } from './middleware/auth';
import adventureRouter from './routes/adventure';
import cratediggerRouter from './routes/agents/cratedigger';
import releaseRadarRouter from './routes/agents/release-radar';
import cardsRouter from './routes/cards';
import concertsRouter from './routes/concerts';
import { DJSession } from './routes/dj/DJSession';
import djWsRouter from './routes/dj/ws';
import explainRouter from './routes/explain';
import lyricsRouter from './routes/lyrics';
import playlistCoverRouter from './routes/playlist/cover';
import playlistTitleRouter from './routes/playlist/title';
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
  ADMIN_SECRET?: string;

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

// ---------------------------------------------------------------------------
// Route registration
// Public routes: /health, /search, /cards (track info is not user-specific)
// All user-data routes require a verified session via requireAuth middleware.
// ---------------------------------------------------------------------------

// Public — no auth required
app.route('/search', searchRouter);
app.route('/cards', cardsRouter);
app.route('/explain', explainRouter);

// Playlist AI helpers (title + cover) are public — they take a list of track IDs
// and return suggestions; nothing user-private leaves the server.
app.route('/playlist/title', playlistTitleRouter);
app.route('/playlist/cover', playlistCoverRouter);

// Protected — require a verified session; userId is populated by requireAuth
app.use('/recommendations/*', requireAuth);
app.use('/adventure/*', requireAuth);
app.use('/concerts/*', requireAuth);
app.use('/lyrics/*', requireAuth);
app.use('/dj/*', requireAuth);
app.use('/agents/*', requireAuth);

app.route('/recommendations', recommendationsRouter);
app.route('/adventure', adventureRouter);
app.route('/concerts', concertsRouter);
app.route('/lyrics', lyricsRouter);
app.route('/dj', djWsRouter);
app.route('/agents/cratedigger', cratediggerRouter);
app.route('/agents/release-radar', releaseRadarRouter);

// Admin — protected by x-admin-secret header
app.get('/admin/cost', requireAdmin, async (c) => {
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
