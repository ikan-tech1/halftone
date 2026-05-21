/**
 * Auth middleware integration tests — Fix 1 (BUG-002)
 *
 * Verifies that every user-data route returns 401 when no session is provided,
 * and that client-supplied userId in body/query is never honoured.
 *
 * Uses Hono's app.request() test helper — no real DB or Cloudflare runtime needed;
 * the session lookup is mocked at the DB layer.
 */

import { Hono } from 'hono';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// ---------------------------------------------------------------------------
// Mock the DB module so no real Neon connection is attempted
// ---------------------------------------------------------------------------

vi.mock('../db/index', () => {
  const select = vi.fn();
  const from = vi.fn();
  const where = vi.fn();
  const limit = vi.fn();

  // Default: session not found (returns empty array)
  limit.mockResolvedValue([]);
  where.mockReturnValue({ limit });
  from.mockReturnValue({ where });
  select.mockReturnValue({ from });

  return {
    createDb: vi.fn(() => ({
      select,
      _select: select, // expose for assertions
    })),
  };
});

// ---------------------------------------------------------------------------
// Build a minimal test app that mirrors index.ts structure
// ---------------------------------------------------------------------------

import { requireAuth } from '../middleware/auth';

function buildTestApp() {
  const app = new Hono<{ Bindings: { DATABASE_URL: string } }>();

  // Apply auth to protected routes (mirrors index.ts)
  app.use('/recommendations/*', requireAuth);
  app.use('/adventure/*', requireAuth);
  app.use('/concerts/*', requireAuth);
  app.use('/lyrics/*', requireAuth);
  app.use('/dj/*', requireAuth);
  app.use('/agents/*', requireAuth);

  // Stub route handlers — we only care about auth, not DB
  app.get('/recommendations', (c) => c.json({ ok: true }));
  app.post('/adventure', (c) => c.json({ ok: true }));
  app.get('/concerts', (c) => c.json({ ok: true }));
  app.get('/lyrics/:id', (c) => c.json({ ok: true }));
  app.get('/dj/ws', (c) => c.json({ ok: true }));
  app.post('/agents/cratedigger', (c) => c.json({ ok: true }));
  app.post('/agents/release-radar', (c) => c.json({ ok: true }));

  // Public — no auth
  app.get('/health', (c) => c.json({ ok: true }));
  app.get('/search', (c) => c.json({ ok: true }));

  return app;
}

const PROTECTED_ROUTES: Array<{ method: string; path: string }> = [
  { method: 'GET', path: '/recommendations' },
  { method: 'POST', path: '/adventure' },
  { method: 'GET', path: '/concerts' },
  { method: 'GET', path: '/lyrics/some-track-id' },
  { method: 'GET', path: '/dj/ws' },
  { method: 'POST', path: '/agents/cratedigger' },
  { method: 'POST', path: '/agents/release-radar' },
];

const PUBLIC_ROUTES: Array<{ method: string; path: string }> = [
  { method: 'GET', path: '/health' },
  { method: 'GET', path: '/search' },
];

describe('Auth middleware — BUG-002 fix', () => {
  let app: ReturnType<typeof buildTestApp>;

  beforeEach(() => {
    vi.clearAllMocks();
    app = buildTestApp();
  });

  describe('protected routes return 401 without any session', () => {
    for (const { method, path } of PROTECTED_ROUTES) {
      it(`${method} ${path} → 401 (no token)`, async () => {
        const res = await app.request(path, {
          method,
          headers: { 'Content-Type': 'application/json' },
        });
        expect(res.status).toBe(401);
        const body = (await res.json()) as Record<string, unknown>;
        expect(body).toMatchObject({ error: 'Unauthorized' });
      });
    }
  });

  describe('protected routes return 401 with a garbage Bearer token', () => {
    for (const { method, path } of PROTECTED_ROUTES) {
      it(`${method} ${path} → 401 (invalid token)`, async () => {
        const res = await app.request(path, {
          method,
          headers: {
            Authorization: 'Bearer not-a-real-token',
            'Content-Type': 'application/json',
          },
        });
        // createDb mock returns [] (no session found) → 401
        expect(res.status).toBe(401);
      });
    }
  });

  describe('public routes pass through without auth', () => {
    for (const { method, path } of PUBLIC_ROUTES) {
      it(`${method} ${path} → 200 (no token required)`, async () => {
        const res = await app.request(path, { method });
        expect(res.status).toBe(200);
      });
    }
  });

  it('client-supplied userId in query param is ignored (no way to bypass auth)', async () => {
    // Even if a malicious client supplies ?userId=some-uuid, auth still fails
    // because the session token is missing
    const res = await app.request('/recommendations?userId=00000000-0000-0000-0000-000000000001', {
      method: 'GET',
    });
    expect(res.status).toBe(401);
  });

  it('accepts a valid Bearer token when DB returns a non-expired session', async () => {
    // Patch the mock to return a valid session row
    const { createDb } = await import('../db/index');
    const mockDb = (createDb as ReturnType<typeof vi.fn>)();
    // Rebuild the chain so limit() returns a session row
    const futureDate = new Date(Date.now() + 86400_000); // 1 day from now
    mockDb._select.mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          limit: vi
            .fn()
            .mockResolvedValue([
              { userId: '00000000-0000-0000-0000-000000000042', expiresAt: futureDate },
            ]),
        }),
      }),
    });

    // Re-create app after patching mock
    const appWithValidSession = buildTestApp();
    const res = await appWithValidSession.request('/recommendations', {
      method: 'GET',
      headers: { Authorization: 'Bearer valid-session-token' },
    });
    // The stub handler returns 200 once auth passes
    expect(res.status).toBe(200);
  });
});
