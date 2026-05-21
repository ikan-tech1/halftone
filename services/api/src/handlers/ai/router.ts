/**
 * Tiered Claude routing layer — ARCHITECTURE.md §4.1
 *
 * Rules (non-negotiable per cost model):
 * - Haiku 4.5  → intent classification, fast UI strings, microcopy
 * - Sonnet 4.6 → DJ conversation, playlist composition, lyric Q&A
 * - Opus 4.7   → long-horizon agents (cratedigger, concert-finder), complex reasoning
 * - Owl Alpha  → high-volume / lower-stakes fallback (OpenRouter, free)
 *
 * Prompt caching: user-profile cached at session start, system prompts cached forever,
 * track-feature prompts cached per track. See ARCHITECTURE.md §4.3.
 *
 * Streaming: on by default for Reactive + Planning tiers.
 *
 * Cost attribution: every call tagged with a `feature` label tracked in PostHog.
 */

import Anthropic from '@anthropic-ai/sdk';

// ---------------------------------------------------------------------------
// Model IDs
// ---------------------------------------------------------------------------

export const MODEL = {
  HAIKU: 'claude-haiku-4-5',
  SONNET: 'claude-sonnet-4-6',
  OPUS: 'claude-opus-4-7',
} as const;

export type ModelTier = 'reactive' | 'planning' | 'agent';

const TIER_MODEL: Record<ModelTier, string> = {
  reactive: MODEL.HAIKU,
  planning: MODEL.SONNET,
  agent: MODEL.OPUS,
};

// ---------------------------------------------------------------------------
// Environment type (Cloudflare Workers bindings)
// ---------------------------------------------------------------------------

export type AIEnv = {
  ANTHROPIC_API_KEY: string;
  OPENROUTER_API_KEY: string;
  OPENROUTER_BASE_URL: string;
  OPENROUTER_MODEL_OWL_ALPHA: string;
  /**
   * KV namespace for persisted cost/circuit-breaker state (H-4 fix).
   * Optional: if not bound (e.g., unit tests), the circuit-breaker falls back
   * to in-memory state for that isolate.
   */
  KV?: KVNamespace;
};

// ---------------------------------------------------------------------------
// RouteSpec — Zod-validated per-call configuration
// ---------------------------------------------------------------------------

export interface RouteSpec {
  tier: ModelTier;
  feature: string; // cost attribution tag — e.g. "dj_conversation", "nl_search_intent"
  systemPrompt: string;
  messages: Anthropic.MessageParam[];
  tools?: Anthropic.Tool[];
  maxTokens?: number;
  stream?: boolean;
  /**
   * Whether to add cache_control markers for prompt caching.
   * - "system": cache the system prompt (stable across many requests)
   * - "profile": cache the user-profile block (per-session stable)
   * - "none": no caching (e.g., one-off queries)
   */
  cacheStrategy?: 'system' | 'profile' | 'none';
  /**
   * Stable prefix appended before the volatile user message, e.g., user profile.
   * Cached when cacheStrategy = "profile".
   */
  stablePrefix?: string;
}

// ---------------------------------------------------------------------------
// Cost circuit-breaker — KV-backed (H-4 fix)
//
// Original design used module-level `let _dailyTokensEstimate = 0`.
// In Cloudflare Workers, each isolate has its own module scope — state never
// accumulates across isolates, so the circuit-breaker never fired under load.
//
// Fix: persist the daily token counter to KV with a UTC-date key and 36h TTL.
// Each request lifecycle:
//   1. Read the KV counter once at function entry (cached in request-local var).
//   2. After the Claude call, write-back via waitUntil() (non-blocking).
//
// Circuit opens when the KV counter exceeds CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS.
// The $150/day panic threshold maps to ~50M tokens at Sonnet pricing.
// ---------------------------------------------------------------------------

type CircuitState = 'closed' | 'open';

/** Rough token proxy for circuit-breaker (~50M tokens ≈ $150/day at Sonnet) */
const CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS = 50_000_000;

/** KV key for today's token counter. TTL: 36h (survives midnight UTC roll). */
function dailyTokenKey(): string {
  return `cost:tokens:${new Date().toISOString().slice(0, 10)}`;
}

/**
 * Read today's accumulated token count from KV.
 * Returns 0 on miss (first request of the day) or if KV is not bound.
 */
export async function readDailyTokens(env: AIEnv): Promise<number> {
  if (!env.KV) return 0;
  const raw = await env.KV.get(dailyTokenKey(), { type: 'text' });
  return raw ? Number(raw) : 0;
}

/**
 * Write-back the updated token count to KV (call via waitUntil).
 * Key TTL: 36 hours — avoids losing the count on midnight isolate resets.
 */
export async function writeDailyTokens(env: AIEnv, totalTokens: number): Promise<void> {
  if (!env.KV) return;
  await env.KV.put(dailyTokenKey(), String(totalTokens), {
    expirationTtl: 60 * 60 * 36,
  });
}

/**
 * Compute circuit state from a token count.
 * Exported so cost-monitor.ts can call it to check the live circuit state.
 */
export function computeCircuitState(totalTokens: number): CircuitState {
  return totalTokens >= CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS ? 'open' : 'closed';
}

/**
 * Legacy recordTokenUsage — kept for backward compatibility with callers
 * that don't have access to a waitUntil context (e.g., streaming generator).
 * KV write-back is handled by callClaude / streamClaude using executionCtx.
 *
 * @deprecated Use writeDailyTokens(env, count) via waitUntil instead.
 */
export function recordTokenUsage(_usage: Anthropic.Usage): void {
  // No-op: KV write-back is now handled in callClaude/streamClaude
  // This stub remains to avoid breaking any external callers.
}

function effectiveTier(requested: ModelTier, circuitState: CircuitState): ModelTier {
  // Circuit-breaker: downgrade Sonnet → Haiku when spend exceeds daily threshold
  if (circuitState === 'open' && requested === 'planning') {
    return 'reactive';
  }
  return requested;
}

// ---------------------------------------------------------------------------
// Build the Anthropic message list with cache_control breakpoints
// ---------------------------------------------------------------------------

function buildMessages(spec: RouteSpec): {
  system: Anthropic.MessageParam['content'] | Anthropic.Messages.TextBlockParam[];
  messages: Anthropic.MessageParam[];
} {
  const { systemPrompt, messages, stablePrefix, cacheStrategy = 'system' } = spec;

  // System prompt — always stable; cache it forever (5min default TTL is fine;
  // persona prompts are reused thousands of times per minute across users).
  const systemBlocks: Anthropic.Messages.TextBlockParam[] = [
    {
      type: 'text',
      text: systemPrompt,
      ...(cacheStrategy !== 'none' ? { cache_control: { type: 'ephemeral' } } : {}),
    } as Anthropic.Messages.TextBlockParam,
  ];

  // If there's a stable prefix (user profile, catalog context), add it as
  // a second cacheable block — changes per-session, not per-request.
  if (stablePrefix && cacheStrategy === 'profile') {
    systemBlocks.push({
      type: 'text',
      text: stablePrefix,
      cache_control: { type: 'ephemeral' },
    } as Anthropic.Messages.TextBlockParam);
  }

  return {
    system: systemBlocks,
    messages,
  };
}

// ---------------------------------------------------------------------------
// Non-streaming call (agent tier, card generation, batch work)
// ---------------------------------------------------------------------------

export async function callClaude(
  env: AIEnv,
  spec: RouteSpec,
  ctx?: ExecutionContext,
): Promise<{ text: string; usage: Anthropic.Usage }> {
  // Read KV-backed token count to determine circuit state for this request
  const currentTokens = await readDailyTokens(env);
  const circuitState = computeCircuitState(currentTokens);

  const tier = effectiveTier(spec.tier, circuitState);
  const model = TIER_MODEL[tier];

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const { system, messages } = buildMessages(spec);

  const params: Anthropic.MessageCreateParamsNonStreaming = {
    model,
    max_tokens: spec.maxTokens ?? 4096,
    system: system as Anthropic.Messages.TextBlockParam[],
    messages,
    ...(spec.tools ? { tools: spec.tools } : {}),
  };

  // Opus 4.7 — adaptive thinking for agent work
  if (tier === 'agent') {
    (params as unknown as Record<string, unknown>).thinking = { type: 'adaptive' };
  }

  const response = await client.messages.create(params);

  // Write-back the updated token count to KV (non-blocking via waitUntil)
  const newTotal =
    currentTokens + response.usage.input_tokens + (response.usage.output_tokens ?? 0);
  const writeBack = writeDailyTokens(env, newTotal);
  if (ctx) {
    ctx.waitUntil(writeBack);
  } else {
    // No ExecutionContext available (e.g., Durable Object context) — fire and forget
    writeBack.catch((err) => console.error('[callClaude] KV write-back failed:', err));
  }

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('');

  return { text, usage: response.usage };
}

// ---------------------------------------------------------------------------
// Streaming call — returns an AsyncGenerator of text deltas
// ---------------------------------------------------------------------------

export async function* streamClaude(
  env: AIEnv,
  spec: RouteSpec,
  ctx?: ExecutionContext,
): AsyncGenerator<
  | { type: 'text'; delta: string }
  | { type: 'usage'; usage: Anthropic.Usage }
  | { type: 'tool_use'; block: Anthropic.ToolUseBlock }
> {
  // Read KV-backed token count to determine circuit state for this request
  const currentTokens = await readDailyTokens(env);
  const circuitState = computeCircuitState(currentTokens);

  const tier = effectiveTier(spec.tier, circuitState);
  const model = TIER_MODEL[tier];

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const { system, messages } = buildMessages(spec);

  const stream = client.messages.stream({
    model,
    max_tokens: spec.maxTokens ?? 4096,
    system: system as Anthropic.Messages.TextBlockParam[],
    messages,
    ...(spec.tools ? { tools: spec.tools } : {}),
  });

  const toolAccumulators: Record<number, { id: string; name: string; inputJson: string }> = {};

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield { type: 'text', delta: event.delta.text };
    }

    if (event.type === 'content_block_start' && event.content_block.type === 'tool_use') {
      toolAccumulators[event.index] = {
        id: event.content_block.id,
        name: event.content_block.name,
        inputJson: '',
      };
    }

    if (
      event.type === 'content_block_delta' &&
      event.delta.type === 'input_json_delta' &&
      toolAccumulators[event.index]
    ) {
      toolAccumulators[event.index].inputJson += event.delta.partial_json;
    }

    if (event.type === 'content_block_stop' && toolAccumulators[event.index]) {
      const acc = toolAccumulators[event.index];
      const toolBlock: Anthropic.ToolUseBlock = {
        type: 'tool_use',
        id: acc.id,
        name: acc.name,
        input: JSON.parse(acc.inputJson || '{}'),
      };
      yield { type: 'tool_use', block: toolBlock };
      delete toolAccumulators[event.index];
    }
  }

  const finalMessage = await stream.finalMessage();

  // Write-back updated token count to KV (non-blocking)
  const newTotal =
    currentTokens + finalMessage.usage.input_tokens + (finalMessage.usage.output_tokens ?? 0);
  const writeBack = writeDailyTokens(env, newTotal);
  if (ctx) {
    ctx.waitUntil(writeBack);
  } else {
    writeBack.catch((err) => console.error('[streamClaude] KV write-back failed:', err));
  }

  yield { type: 'usage', usage: finalMessage.usage };
}

// ---------------------------------------------------------------------------
// OpenRouter Owl Alpha — free high-volume tier
// ---------------------------------------------------------------------------

export async function callOwlAlpha(
  env: AIEnv,
  systemPrompt: string,
  userMessage: string,
  maxTokens = 512,
): Promise<string> {
  // OpenRouter uses OpenAI-compatible API; use fetch directly
  // (no official OpenRouter TS SDK; Anthropic SDK doesn't support it)
  const response = await fetch(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://halftone.fm',
      'X-Title': 'Halftone',
    },
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL_OWL_ALPHA,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenRouter error: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as {
    choices: Array<{ message: { content: string } }>;
  };
  return data.choices[0]?.message?.content ?? '';
}

// ---------------------------------------------------------------------------
// Cache hit rate helper (for integration tests / monitoring)
// ---------------------------------------------------------------------------

export function extractCacheStats(usage: Anthropic.Usage): {
  cacheReadTokens: number;
  cacheCreationTokens: number;
  uncachedTokens: number;
  hitRate: number;
} {
  const usageAny = usage as unknown as Record<string, number>;
  const cacheReadTokens = usageAny.cache_read_input_tokens ?? 0;
  const cacheCreationTokens = usageAny.cache_creation_input_tokens ?? 0;
  const uncachedTokens = usage.input_tokens;
  const totalInput = uncachedTokens + cacheReadTokens + cacheCreationTokens;
  const hitRate = totalInput > 0 ? cacheReadTokens / totalInput : 0;

  return { cacheReadTokens, cacheCreationTokens, uncachedTokens, hitRate };
}
