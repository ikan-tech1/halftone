/**
 * Better Auth session middleware for Hono on Cloudflare Workers.
 *
 * Accepts session token via:
 *   1. `Authorization: Bearer <token>` header
 *   2. `better-auth.session_token` cookie (Better Auth default cookie name)
 *
 * On valid session: attaches verified userId to context via `c.set('userId', id)`.
 * On missing/invalid session: returns 401 JSON — never falls through to route handler.
 *
 * Usage (in app or sub-router):
 *   import { requireAuth, type AuthEnv } from '../middleware/auth';
 *   app.use('/protected-prefix/*', requireAuth);
 *
 * Public routes (health, auth callbacks) MUST be registered BEFORE this middleware.
 */

import { eq } from 'drizzle-orm';
import { createMiddleware } from 'hono/factory';
import { createDb } from '../db/index';
import { session } from '../db/schema';

// ---------------------------------------------------------------------------
// Hono context variable typing
// ---------------------------------------------------------------------------

export type AuthVariables = {
  userId: string;
};

// ---------------------------------------------------------------------------
// Environment shape needed by the middleware
// ---------------------------------------------------------------------------

export type AuthEnv = {
  DATABASE_URL: string;
};

// ---------------------------------------------------------------------------
// Cookie parser — extract a single named cookie value from the Cookie header.
// We don't pull in a full cookie library; this is sufficient for our token.
// ---------------------------------------------------------------------------

function parseCookie(cookieHeader: string, name: string): string | null {
  for (const part of cookieHeader.split(';')) {
    const [k, v] = part.trim().split('=');
    if (k?.trim() === name && v) {
      return decodeURIComponent(v.trim());
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Token extraction — Bearer header wins over cookie
// ---------------------------------------------------------------------------

function extractToken(req: Request): string | null {
  // 1. Authorization: Bearer <token>
  const authHeader = req.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }

  // 2. better-auth session cookie
  const cookieHeader = req.headers.get('Cookie');
  if (cookieHeader) {
    const fromCookie = parseCookie(cookieHeader, 'better-auth.session_token');
    if (fromCookie) return fromCookie;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Middleware factory
// ---------------------------------------------------------------------------

export const requireAuth = createMiddleware<{
  Bindings: AuthEnv;
  Variables: AuthVariables;
}>(async (c, next) => {
  const token = extractToken(c.req.raw);
  if (!token) {
    return c.json({ error: 'Unauthorized', reason: 'No session token provided' }, 401);
  }

  let verifiedUserId: string | null = null;

  try {
    const db = createDb(c.env as AuthEnv);
    const now = new Date();

    const rows = await db
      .select({ userId: session.userId, expiresAt: session.expiresAt })
      .from(session)
      .where(eq(session.token, token))
      .limit(1);

    const row = rows[0];
    if (row && row.expiresAt > now) {
      verifiedUserId = row.userId;
    }
  } catch (err) {
    console.error('[auth] Session lookup failed:', err);
    // Treat DB errors as auth failures — do not leak DB errors to caller
    return c.json({ error: 'Unauthorized', reason: 'Session verification failed' }, 401);
  }

  if (!verifiedUserId) {
    return c.json({ error: 'Unauthorized', reason: 'Session expired or not found' }, 401);
  }

  c.set('userId', verifiedUserId);
  await next();
});

// ---------------------------------------------------------------------------
// Admin-only middleware — verifies x-admin-secret header
// ---------------------------------------------------------------------------

export type AdminEnv = {
  ADMIN_SECRET?: string;
};

export const requireAdmin = createMiddleware<{
  Bindings: AdminEnv;
}>(async (c, next) => {
  const secret = c.env.ADMIN_SECRET;
  const provided = c.req.header('x-admin-secret');

  if (!secret || !provided || provided !== secret) {
    return c.json({ error: 'Forbidden', reason: 'Invalid or missing admin secret' }, 403);
  }

  await next();
});
