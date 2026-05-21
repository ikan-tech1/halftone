/**
 * OpenRouter helper for Vercel Edge Functions.
 *
 * Replaces services/api/src/handlers/ai/router.ts for the Vercel runtime.
 * - Reads process.env.OPENROUTER_API_KEY (set on Vercel)
 * - No KV bindings — uses in-memory LRU per edge isolate (best-effort cache;
 *   misses just re-call the model — cheap on Owl Alpha free tier)
 *
 * NOTE: In-memory cache resets when the edge isolate is evicted (cold start).
 * This is intentional: Vercel edge isolates are ephemeral. Cache hits within a
 * single warm isolate keep latency low; cold starts re-call the model.
 */

import { BUDGET_LLM_MS, withTimeout } from './timeout';

// ---------------------------------------------------------------------------
// Model constants
// ---------------------------------------------------------------------------

export const MODEL = {
  FAST: 'openrouter/owl-alpha',
  BALANCED: 'openrouter/owl-alpha',
  AGENT: 'openrouter/owl-alpha',
} as const;

const OPENROUTER_BASE = 'https://openrouter.ai/api/v1';

// ---------------------------------------------------------------------------
// Types (OpenAI-compatible)
// ---------------------------------------------------------------------------

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | Array<{ type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }>;
  tool_call_id?: string;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }>;
}

export interface OpenRouterTool {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

interface OpenRouterUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

interface OpenRouterChatResponse {
  id: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string | null;
      tool_calls?: Array<{
        id: string;
        type: 'function';
        function: { name: string; arguments: string };
      }>;
    };
    finish_reason: string;
  }>;
  usage: OpenRouterUsage;
}

// ---------------------------------------------------------------------------
// Request helpers
// ---------------------------------------------------------------------------

function getApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY ?? '';
  return key;
}

function buildHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${getApiKey()}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://halftone.fm',
    'X-Title': 'Halftone',
  };
}

// ---------------------------------------------------------------------------
// Simple in-memory LRU cache (per edge isolate)
// ---------------------------------------------------------------------------

const LRU_MAX = 256;
const lruCache = new Map<string, unknown>();

function lruGet<T>(key: string): T | undefined {
  const val = lruCache.get(key);
  if (val !== undefined) {
    // Move to end (most-recently used)
    lruCache.delete(key);
    lruCache.set(key, val);
  }
  return val as T | undefined;
}

function lruSet(key: string, value: unknown): void {
  if (lruCache.size >= LRU_MAX) {
    // Evict least-recently used (first entry)
    const first = lruCache.keys().next().value;
    if (first !== undefined) lruCache.delete(first);
  }
  lruCache.set(key, value);
}

// ---------------------------------------------------------------------------
// Mock response when no API key is configured (local dev)
// ---------------------------------------------------------------------------

function isMockMode(): boolean {
  return !getApiKey();
}

function mockTextResponse(systemPrompt: string, _userContent: string): string {
  if (systemPrompt.includes('playlist'))
    return '{"proposals":[{"title":"Late-night kitchen wandering","tagline":"for the 2am stretch"},{"title":"A quiet preview","tagline":"mostly slow, mostly soft"},{"title":"The shape of next week","tagline":"a quiet arrival"}]}';
  if (systemPrompt.includes('recommendation'))
    return "Because of what you've been playing — same late-night cluster.";
  if (systemPrompt.includes('adventure') || systemPrompt.includes('waypoint'))
    return '[{"step":1,"bpm_target":90,"energy":0.4,"mood_tags":["ambient"],"genre_hint":"ambient"},{"step":2,"bpm_target":95,"energy":0.45,"mood_tags":["ambient"],"genre_hint":"ambient"}]';
  return 'A thoughtful selection for your listening session.';
}

// ---------------------------------------------------------------------------
// callOwl — non-streaming, returns text
// ---------------------------------------------------------------------------

export interface CallOwlOptions {
  messages: OpenRouterMessage[];
  systemPrompt?: string;
  model?: string;
  maxTokens?: number;
  tools?: OpenRouterTool[];
  /** LRU cache key — if set, result is cached in-process */
  cacheKey?: string;
}

export async function callOwl(opts: CallOwlOptions): Promise<string> {
  const { messages, systemPrompt, model = MODEL.FAST, maxTokens = 1024, tools, cacheKey } = opts;

  // Check in-memory cache
  if (cacheKey) {
    const cached = lruGet<string>(cacheKey);
    if (cached !== undefined) return cached;
  }

  // Mock mode: return canned response
  if (isMockMode()) {
    const sysStr =
      systemPrompt ?? (typeof messages[0]?.content === 'string' ? messages[0].content : '');
    const userStr =
      typeof messages[messages.length - 1]?.content === 'string'
        ? (messages[messages.length - 1].content as string)
        : '';
    const result = mockTextResponse(sysStr, userStr);
    if (cacheKey) lruSet(cacheKey, result);
    return result;
  }

  const allMessages: OpenRouterMessage[] = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  const body: Record<string, unknown> = {
    model,
    max_tokens: maxTokens,
    messages: allMessages,
    stream: false,
  };
  if (tools && tools.length > 0) body.tools = tools;

  const fetchResponse = fetch(`${OPENROUTER_BASE}/chat/completions`, {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(BUDGET_LLM_MS),
  });

  const response = await withTimeout(fetchResponse, BUDGET_LLM_MS);

  if (!response.ok) {
    const errText = await response.text().catch(() => '(body unreadable)');
    throw new Error(`OpenRouter error ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as OpenRouterChatResponse;
  const text = data.choices[0]?.message?.content ?? '';

  if (cacheKey) lruSet(cacheKey, text);
  return text;
}

// ---------------------------------------------------------------------------
// streamOwl — async generator of text chunks + tool blocks
// ---------------------------------------------------------------------------

export async function* streamOwl(opts: {
  messages: OpenRouterMessage[];
  systemPrompt?: string;
  model?: string;
  maxTokens?: number;
  tools?: OpenRouterTool[];
}): AsyncGenerator<
  { type: 'text'; delta: string } | { type: 'tool_use'; block: ToolUseBlock } | { type: 'done' }
> {
  const { messages, systemPrompt, model = MODEL.FAST, maxTokens = 2048, tools } = opts;

  if (isMockMode()) {
    // In mock mode, stream a fake response word by word
    const words = 'Playing something for the late night — melancholy, some space to breathe.'.split(
      ' ',
    );
    for (const word of words) {
      yield { type: 'text', delta: `${word} ` };
      await new Promise((r) => setTimeout(r, 30));
    }
    yield { type: 'done' };
    return;
  }

  const allMessages: OpenRouterMessage[] = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  const body: Record<string, unknown> = {
    model,
    max_tokens: maxTokens,
    messages: allMessages,
    stream: true,
  };
  if (tools && tools.length > 0) body.tools = tools;

  const response = await withTimeout(
    fetch(`${OPENROUTER_BASE}/chat/completions`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(BUDGET_LLM_MS),
    }),
    BUDGET_LLM_MS,
  );

  if (!response.ok) {
    const errText = await response.text().catch(() => '(body unreadable)');
    throw new Error(`OpenRouter stream error ${response.status}: ${errText}`);
  }

  if (!response.body) {
    throw new Error('OpenRouter returned no stream body');
  }

  const toolAccumulators: Record<number, { id: string; name: string; argumentsJson: string }> = {};

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;

        let chunk: {
          choices?: Array<{
            index: number;
            delta: {
              content?: string;
              tool_calls?: Array<{
                index: number;
                id?: string;
                type?: string;
                function?: { name?: string; arguments?: string };
              }>;
            };
            finish_reason?: string;
          }>;
        };

        try {
          chunk = JSON.parse(trimmed.slice(6)) as typeof chunk;
        } catch {
          continue;
        }

        if (!chunk.choices) continue;

        for (const choice of chunk.choices) {
          const delta = choice.delta;

          if (typeof delta.content === 'string' && delta.content) {
            yield { type: 'text', delta: delta.content };
          }

          if (delta.tool_calls) {
            for (const tcDelta of delta.tool_calls) {
              const idx = tcDelta.index ?? 0;
              if (!toolAccumulators[idx]) {
                toolAccumulators[idx] = { id: '', name: '', argumentsJson: '' };
              }
              if (tcDelta.id) toolAccumulators[idx].id = tcDelta.id;
              if (tcDelta.function?.name) toolAccumulators[idx].name = tcDelta.function.name;
              if (tcDelta.function?.arguments)
                toolAccumulators[idx].argumentsJson += tcDelta.function.arguments;
            }
          }

          if (choice.finish_reason === 'tool_calls' || choice.finish_reason === 'stop') {
            for (const [, acc] of Object.entries(toolAccumulators)) {
              if (acc.name) {
                let input: Record<string, unknown> = {};
                try {
                  input = JSON.parse(acc.argumentsJson || '{}') as Record<string, unknown>;
                } catch {
                  /* noop */
                }
                yield {
                  type: 'tool_use',
                  block: {
                    type: 'tool_use',
                    id: acc.id || `call_${Math.random().toString(36).slice(2)}`,
                    name: acc.name,
                    input,
                  },
                };
              }
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  yield { type: 'done' };
}

// ---------------------------------------------------------------------------
// CORS headers helper
// ---------------------------------------------------------------------------

export const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
} as const;

export function corsResponse(body: string, init: ResponseInit = {}): Response {
  const headers = new Headers(init.headers);
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    headers.set(k, v);
  }
  return new Response(body, { ...init, headers });
}

export function jsonResponse<T = unknown>(data: T, status = 200): Response {
  return corsResponse(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

// ---------------------------------------------------------------------------
// LRU cache export (used by routes that manage their own cache keys)
// ---------------------------------------------------------------------------

export { lruGet, lruSet };
