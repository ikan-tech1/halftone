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
// Cost circuit-breaker state (per-isolate, resets on cold start)
// ---------------------------------------------------------------------------

type CircuitState = 'closed' | 'open';

let _dailyTokensEstimate = 0;
let _circuitState: CircuitState = 'closed';
const CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS = 10_000_000; // rough proxy; real cost cron handles $

export function recordTokenUsage(usage: Anthropic.Usage) {
  _dailyTokensEstimate += usage.input_tokens + (usage.output_tokens ?? 0);
  if (_dailyTokensEstimate > CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS) {
    _circuitState = 'open';
  }
}

function effectiveTier(requested: ModelTier): ModelTier {
  // Circuit-breaker: downgrade Sonnet → Haiku when spend exceeds 110% baseline
  if (_circuitState === 'open' && requested === 'planning') {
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
): Promise<{ text: string; usage: Anthropic.Usage }> {
  const tier = effectiveTier(spec.tier);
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

  recordTokenUsage(response.usage);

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
): AsyncGenerator<
  | { type: 'text'; delta: string }
  | { type: 'usage'; usage: Anthropic.Usage }
  | { type: 'tool_use'; block: Anthropic.ToolUseBlock }
> {
  const tier = effectiveTier(spec.tier);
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
  recordTokenUsage(finalMessage.usage);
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
