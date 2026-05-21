/**
 * DJ WebSocket route — /dj/ws
 *
 * Routes the WebSocket upgrade to the per-user DJSession Durable Object.
 * Sticky: same user always hits the same DO instance.
 *
 * See ARCHITECTURE.md §4.4 and §7.2
 */

import { Hono } from 'hono';

type DjWsEnv = {
  DJ_SESSION: DurableObjectNamespace;
};
type AppEnv = { Bindings: DjWsEnv };

export const djWsRouter = new Hono<AppEnv>();

djWsRouter.get('/ws', async (c) => {
  const upgrade = c.req.header('Upgrade');
  if (upgrade !== 'websocket') {
    return c.text('Expected WebSocket upgrade', 426);
  }

  // Route to per-user Durable Object (sticky by userId)
  const userId = c.req.query('userId') ?? 'anonymous';
  const doId = c.env.DJ_SESSION.idFromName(userId);
  const stub = c.env.DJ_SESSION.get(doId);

  // Forward the entire request to the Durable Object
  return stub.fetch(c.req.raw);
});

export default djWsRouter;
