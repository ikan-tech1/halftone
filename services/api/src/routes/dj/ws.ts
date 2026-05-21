/**
 * DJ WebSocket route — /dj/ws
 *
 * Routes the WebSocket upgrade to the per-user DJSession Durable Object.
 * Sticky: same user always hits the same DO instance.
 *
 * Auth: requireAuth middleware (applied at the /dj/* prefix in index.ts) verifies
 * the session token and attaches the verified userId to context before this handler
 * is invoked. The userId is NEVER trusted from query params or request body.
 *
 * See ARCHITECTURE.md §4.4 and §7.2
 */

import { Hono } from 'hono';
import type { AuthVariables } from '../../middleware/auth';

type DjWsEnv = {
  DJ_SESSION: DurableObjectNamespace;
};
type AppEnv = { Bindings: DjWsEnv; Variables: AuthVariables };

export const djWsRouter = new Hono<AppEnv>();

djWsRouter.get('/ws', async (c) => {
  const upgrade = c.req.header('Upgrade');
  if (upgrade !== 'websocket') {
    return c.text('Expected WebSocket upgrade', 426);
  }

  // userId is verified by requireAuth middleware applied at /dj/* in index.ts
  const userId = c.get('userId');

  // Route to per-user Durable Object (sticky by verified userId)
  const doId = c.env.DJ_SESSION.idFromName(userId);
  const stub = c.env.DJ_SESSION.get(doId);

  // Forward the request to the DO, injecting the verified userId as a trusted
  // internal header. This header is stripped from external requests by Cloudflare;
  // only Worker-to-DO calls can set it.
  const forwardedRequest = new Request(c.req.raw, {
    headers: new Headers({
      ...Object.fromEntries(c.req.raw.headers.entries()),
      'x-halftone-user-id': userId,
    }),
  });

  return stub.fetch(forwardedRequest);
});

export default djWsRouter;
