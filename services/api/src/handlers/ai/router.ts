/**
 * Tiered AI routing layer — ARCHITECTURE.md §4.1
 *
 * ALL tiers route through OpenRouter (OpenAI-compatible API).
 * Owl Alpha is free and is the default for all tiers.
 *
 * Tier → model mapping:
 *   reactive  → openrouter/owl-alpha (free, fast, classification/microcopy)
 *   planning  → openrouter/owl-alpha (free default); overflow to
 *                deepseek/deepseek-v4-flash:free (256K context)
 *   agent     → openrouter/owl-alpha (free default); overflow to
 *                qwen/qwen3-next-80b-a3b-instruct:free (complex reasoning)
 *
 * Streaming: OpenAI-compatible SSE — supported natively by OpenRouter.
 *
 * Prompt caching: cache_control markers are preserved in the message
 * structure. OpenRouter passes them through to providers that support it.
 * Owl Alpha may or may not honour them — the markers are no-op-safe.
 *
 * Cost circuit-breaker: still KV-backed, but mostly decorative for free
 * models. Retained for paid overflow models if ever activated.
 *
 * Cost attribution: every call tagged with a `feature` label.
 */

// ---------------------------------------------------------------------------
// Model IDs (OpenRouter)
// ---------------------------------------------------------------------------

export const MODEL = {
  /** Fast/reactive tier — Owl Alpha free */
  FAST: 'openrouter/owl-alpha',
  /** Balanced tier primary — Owl Alpha free */
  BALANCED: 'openrouter/owl-alpha',
  /** Balanced tier overflow — DeepSeek V4 Flash free (256K context) */
  BALANCED_OVERFLOW: 'deepseek/deepseek-v4-flash:free',
  /** Agent tier primary — Owl Alpha free */
  AGENT: 'openrouter/owl-alpha',
  /** Agent tier overflow — Qwen3-Next 80B free (complex reasoning) */
  AGENT_OVERFLOW: 'qwen/qwen3-next-80b-a3b-instruct:free',
} as const;

// Legacy aliases — kept so callers that reference MODEL.HAIKU / .SONNET / .OPUS compile.
// All three now resolve to Owl Alpha via OpenRouter.
export const MODEL_LEGACY = {
  HAIKU: MODEL.FAST,
  SONNET: MODEL.BALANCED,
  OPUS: MODEL.AGENT,
} as const;

export type ModelTier = 'reactive' | 'planning' | 'agent';

const TIER_MODEL: Record<ModelTier, string> = {
  reactive: MODEL.FAST,
  planning: MODEL.BALANCED,
  agent: MODEL.AGENT,
};

// ---------------------------------------------------------------------------
// Environment type (Cloudflare Workers bindings)
// ---------------------------------------------------------------------------

export type AIEnv = {
  /** Required: OpenRouter API key. Canonical path: /Users/eashangupta/Projects/.secrets/openrouter.env */
  OPENROUTER_API_KEY: string;
  /** OpenRouter base URL — defaults to https://openrouter.ai/api/v1 */
  OPENROUTER_BASE_URL: string;
  /** OpenRouter model string for Owl Alpha */
  OPENROUTER_MODEL_OWL_ALPHA: string;
  /**
   * Optional: Anthropic API key. No longer required.
   * Kept in type for backward compatibility; not used for routing.
   */
  ANTHROPIC_API_KEY?: string;
  /**
   * KV namespace for persisted cost/circuit-breaker state.
   * Optional: if not bound (e.g., unit tests), falls back to in-memory state.
   */
  KV?: KVNamespace;
};

// ---------------------------------------------------------------------------
// OpenRouter message types (OpenAI-compatible)
// ---------------------------------------------------------------------------

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content:
    | string
    | Array<{
        type: 'text';
        text: string;
        /** Passed through for providers that support cache_control. No-op for others. */
        cache_control?: { type: 'ephemeral' };
      }>;
  /** Tool call ID — only for role: "tool" */
  tool_call_id?: string;
  /** For assistant messages that made tool calls */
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

interface OpenRouterUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  /** Cache-read token count — present when the provider supports caching. */
  prompt_tokens_details?: {
    cached_tokens?: number;
  };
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
// Normalized usage type (mirrors what callers expect from Anthropic.Usage)
// ---------------------------------------------------------------------------

export interface NormalizedUsage {
  input_tokens: number;
  output_tokens: number;
  /** Populated when the provider returns cache metadata; 0 otherwise. */
  cache_read_input_tokens: number;
  cache_creation_input_tokens: number;
}

// ---------------------------------------------------------------------------
// RouteSpec — per-call configuration
// ---------------------------------------------------------------------------

export interface RouteSpec {
  tier: ModelTier;
  feature: string; // cost attribution tag
  systemPrompt: string;
  messages: OpenRouterMessage[];
  tools?: OpenRouterTool[];
  maxTokens?: number;
  stream?: boolean;
  /**
   * Whether to add cache_control markers for prompt caching.
   * Markers are no-op-safe — providers that don't support them ignore them.
   */
  cacheStrategy?: 'system' | 'profile' | 'none';
  /**
   * Stable prefix appended before the volatile user message (e.g., user profile).
   * Cached when cacheStrategy = "profile".
   */
  stablePrefix?: string;
}

// ---------------------------------------------------------------------------
// Cost circuit-breaker — KV-backed
// ---------------------------------------------------------------------------

type CircuitState = 'closed' | 'open';

/** ~50M tokens proxy — threshold is mostly decorative for free Owl Alpha */
const CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS = 50_000_000;

function dailyTokenKey(): string {
  return `cost:tokens:${new Date().toISOString().slice(0, 10)}`;
}

export async function readDailyTokens(env: AIEnv): Promise<number> {
  if (!env.KV) return 0;
  const raw = await env.KV.get(dailyTokenKey(), { type: 'text' });
  return raw ? Number(raw) : 0;
}

export async function writeDailyTokens(env: AIEnv, totalTokens: number): Promise<void> {
  if (!env.KV) return;
  await env.KV.put(dailyTokenKey(), String(totalTokens), {
    expirationTtl: 60 * 60 * 36,
  });
}

export function computeCircuitState(totalTokens: number): CircuitState {
  return totalTokens >= CIRCUIT_DOWNGRADE_THRESHOLD_TOKENS ? 'open' : 'closed';
}

/**
 * Legacy stub — kept for backward compatibility.
 * @deprecated Use writeDailyTokens(env, count) via waitUntil instead.
 */
export function recordTokenUsage(_usage: NormalizedUsage): void {
  // No-op: KV write-back is handled in callClaude/streamClaude
}

function effectiveTier(requested: ModelTier, circuitState: CircuitState): ModelTier {
  if (circuitState === 'open' && requested === 'planning') {
    return 'reactive';
  }
  return requested;
}

// ---------------------------------------------------------------------------
// Helpers: build OpenRouter request payload
// ---------------------------------------------------------------------------

function getBaseUrl(env: AIEnv): string {
  return env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1';
}

function buildSystemMessages(spec: RouteSpec): OpenRouterMessage[] {
  const { systemPrompt, stablePrefix, cacheStrategy = 'system' } = spec;

  // For providers that support cache_control, wrap the system blocks.
  // For others (including Owl Alpha), cache_control is silently ignored.
  const useCache = cacheStrategy !== 'none';

  const systemContent: OpenRouterMessage['content'] = useCache
    ? [{ type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }]
    : systemPrompt;

  const msgs: OpenRouterMessage[] = [{ role: 'system', content: systemContent }];

  if (stablePrefix && cacheStrategy === 'profile') {
    // Inject stable prefix as a separate system message block
    const prefixContent: OpenRouterMessage['content'] = [
      { type: 'text', text: stablePrefix, cache_control: { type: 'ephemeral' } },
    ];
    msgs.push({ role: 'system', content: prefixContent });
  }

  return msgs;
}

function buildHeaders(env: AIEnv): Record<string, string> {
  return {
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://halftone.fm',
    'X-Title': 'Halftone',
  };
}

// ---------------------------------------------------------------------------
// Non-streaming call (agent tier, card generation, batch work)
// ---------------------------------------------------------------------------

export async function callClaude(
  env: AIEnv,
  spec: RouteSpec,
  ctx?: ExecutionContext,
): Promise<{ text: string; usage: NormalizedUsage }> {
  const currentTokens = await readDailyTokens(env);
  const circuitState = computeCircuitState(currentTokens);

  const tier = effectiveTier(spec.tier, circuitState);
  const model = TIER_MODEL[tier];

  const systemMsgs = buildSystemMessages(spec);
  const allMessages: OpenRouterMessage[] = [...systemMsgs, ...spec.messages];

  const body: Record<string, unknown> = {
    model,
    max_tokens: spec.maxTokens ?? 4096,
    messages: allMessages,
    stream: false,
  };

  if (spec.tools && spec.tools.length > 0) {
    body.tools = spec.tools;
  }

  const response = await fetch(`${getBaseUrl(env)}/chat/completions`, {
    method: 'POST',
    headers: buildHeaders(env),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '(body unreadable)');
    throw new Error(`OpenRouter error ${response.status}: ${errText}`);
  }

  const data = (await response.json()) as OpenRouterChatResponse;

  const choice = data.choices[0];
  if (!choice) {
    throw new Error('OpenRouter returned no choices');
  }

  const text = choice.message.content ?? '';
  const usage = normalizeUsage(data.usage);

  const newTotal = currentTokens + usage.input_tokens + usage.output_tokens;
  const writeBack = writeDailyTokens(env, newTotal);
  if (ctx) {
    ctx.waitUntil(writeBack);
  } else {
    writeBack.catch((err) => console.error('[callClaude] KV write-back failed:', err));
  }

  return { text, usage };
}

// ---------------------------------------------------------------------------
// Streaming call — returns an AsyncGenerator of text/tool_use/usage deltas
// ---------------------------------------------------------------------------

export interface ToolUseBlock {
  type: 'tool_use';
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export async function* streamClaude(
  env: AIEnv,
  spec: RouteSpec,
  ctx?: ExecutionContext,
): AsyncGenerator<
  | { type: 'text'; delta: string }
  | { type: 'usage'; usage: NormalizedUsage }
  | { type: 'tool_use'; block: ToolUseBlock }
> {
  const currentTokens = await readDailyTokens(env);
  const circuitState = computeCircuitState(currentTokens);

  const tier = effectiveTier(spec.tier, circuitState);
  const model = TIER_MODEL[tier];

  const systemMsgs = buildSystemMessages(spec);
  const allMessages: OpenRouterMessage[] = [...systemMsgs, ...spec.messages];

  const body: Record<string, unknown> = {
    model,
    max_tokens: spec.maxTokens ?? 4096,
    messages: allMessages,
    stream: true,
  };

  if (spec.tools && spec.tools.length > 0) {
    body.tools = spec.tools;
  }

  const response = await fetch(`${getBaseUrl(env)}/chat/completions`, {
    method: 'POST',
    headers: buildHeaders(env),
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '(body unreadable)');
    throw new Error(`OpenRouter stream error ${response.status}: ${errText}`);
  }

  if (!response.body) {
    throw new Error('OpenRouter returned no stream body');
  }

  // Accumulate tool call fragments across SSE deltas
  const toolAccumulators: Record<
    number,
    { id: string; name: string; argumentsJson: string }
  > = {};

  let finalUsage: NormalizedUsage = {
    input_tokens: 0,
    output_tokens: 0,
    cache_read_input_tokens: 0,
    cache_creation_input_tokens: 0,
  };

  // Parse OpenAI-compatible SSE stream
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
          usage?: OpenRouterUsage;
        };

        try {
          chunk = JSON.parse(trimmed.slice(6)) as typeof chunk;
        } catch {
          continue;
        }

        // Some OpenRouter providers send final usage in the last chunk
        if (chunk.usage) {
          finalUsage = normalizeUsage(chunk.usage);
        }

        if (!chunk.choices) continue;

        for (const choice of chunk.choices) {
          const delta = choice.delta;

          // Text delta
          if (typeof delta.content === 'string' && delta.content) {
            yield { type: 'text', delta: delta.content };
          }

          // Tool call deltas
          if (delta.tool_calls) {
            for (const tcDelta of delta.tool_calls) {
              const idx = tcDelta.index ?? 0;
              if (!toolAccumulators[idx]) {
                toolAccumulators[idx] = { id: '', name: '', argumentsJson: '' };
              }
              if (tcDelta.id) toolAccumulators[idx].id = tcDelta.id;
              if (tcDelta.function?.name) {
                toolAccumulators[idx].name = tcDelta.function.name;
              }
              if (tcDelta.function?.arguments) {
                toolAccumulators[idx].argumentsJson += tcDelta.function.arguments;
              }
            }
          }

          // Emit complete tool calls when stream finishes (finish_reason = "tool_calls")
          if (choice.finish_reason === 'tool_calls' || choice.finish_reason === 'stop') {
            for (const [, acc] of Object.entries(toolAccumulators)) {
              if (acc.name) {
                const block: ToolUseBlock = {
                  type: 'tool_use',
                  id: acc.id || `call_${Math.random().toString(36).slice(2)}`,
                  name: acc.name,
                  input: (() => {
                    try {
                      return JSON.parse(acc.argumentsJson || '{}') as Record<string, unknown>;
                    } catch {
                      return {} as Record<string, unknown>;
                    }
                  })(),
                };
                yield { type: 'tool_use', block };
              }
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  // KV write-back
  const newTotal = currentTokens + finalUsage.input_tokens + finalUsage.output_tokens;
  const writeBack = writeDailyTokens(env, newTotal);
  if (ctx) {
    ctx.waitUntil(writeBack);
  } else {
    writeBack.catch((err) => console.error('[streamClaude] KV write-back failed:', err));
  }

  yield { type: 'usage', usage: finalUsage };
}

// ---------------------------------------------------------------------------
// OpenRouter Owl Alpha — direct convenience helper (for simple string calls)
// ---------------------------------------------------------------------------

export async function callOwlAlpha(
  env: AIEnv,
  systemPrompt: string,
  userMessage: string,
  maxTokens = 512,
): Promise<string> {
  const model = env.OPENROUTER_MODEL_OWL_ALPHA ?? MODEL.FAST;

  const response = await fetch(`${getBaseUrl(env)}/chat/completions`, {
    method: 'POST',
    headers: buildHeaders(env),
    body: JSON.stringify({
      model,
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

  const data = (await response.json()) as OpenRouterChatResponse;
  return data.choices[0]?.message?.content ?? '';
}

// ---------------------------------------------------------------------------
// Normalize OpenRouter usage → internal NormalizedUsage
// ---------------------------------------------------------------------------

function normalizeUsage(raw: OpenRouterUsage): NormalizedUsage {
  return {
    input_tokens: raw.prompt_tokens ?? 0,
    output_tokens: raw.completion_tokens ?? 0,
    cache_read_input_tokens: raw.prompt_tokens_details?.cached_tokens ?? 0,
    cache_creation_input_tokens: 0,
  };
}

// ---------------------------------------------------------------------------
// Cache hit rate helper (for integration tests / monitoring)
// ---------------------------------------------------------------------------

export function extractCacheStats(usage: NormalizedUsage): {
  cacheReadTokens: number;
  cacheCreationTokens: number;
  uncachedTokens: number;
  hitRate: number;
} {
  const cacheReadTokens = usage.cache_read_input_tokens;
  const cacheCreationTokens = usage.cache_creation_input_tokens;
  const uncachedTokens = usage.input_tokens;
  const totalInput = uncachedTokens + cacheReadTokens + cacheCreationTokens;
  const hitRate = totalInput > 0 ? cacheReadTokens / totalInput : 0;

  return { cacheReadTokens, cacheCreationTokens, uncachedTokens, hitRate };
}
