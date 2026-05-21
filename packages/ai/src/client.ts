/**
 * @halftone/ai — OpenRouter client wrapper with tiered routing and prompt caching.
 *
 * All tiers route through OpenRouter (openrouter/owl-alpha by default — free).
 * The API is OpenAI-compatible: messages: [{role, content}] + model + stream.
 *
 * This client is used for:
 *   - Direct usage in Node.js scripts (ingest, eval, batch jobs)
 *   - The @halftone/ai package that tools/eval imports
 * Browser clients call through the HTTP API; they don't use this directly.
 *
 * Model mapping (all via OpenRouter):
 *   HAIKU → openrouter/owl-alpha  (reactive tier, free)
 *   SONNET → openrouter/owl-alpha (planning tier, free)
 *   OPUS → openrouter/owl-alpha   (agent tier, free)
 *   Overflow models available but not default.
 */

// ---------------------------------------------------------------------------
// Model IDs (OpenRouter)
// ---------------------------------------------------------------------------

export const MODELS = {
  /** Fast/reactive tier — Owl Alpha (free) */
  HAIKU: 'openrouter/owl-alpha',
  /** Planning tier — Owl Alpha (free) */
  SONNET: 'openrouter/owl-alpha',
  /** Agent tier — Owl Alpha (free) */
  OPUS: 'openrouter/owl-alpha',
  /** Overflow: DeepSeek V4 Flash (free, 256K context) */
  BALANCED_OVERFLOW: 'deepseek/deepseek-v4-flash:free',
  /** Overflow: Qwen3-Next 80B (free, complex reasoning) */
  AGENT_OVERFLOW: 'qwen/qwen3-next-80b-a3b-instruct:free',
} as const;

export type ModelId = (typeof MODELS)[keyof typeof MODELS];

// ---------------------------------------------------------------------------
// OpenRouter-compatible message types
// ---------------------------------------------------------------------------

export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content:
    | string
    | Array<{
        type: 'text';
        text: string;
        /** Passed through for providers that support caching; no-op for others. */
        cache_control?: { type: 'ephemeral' };
      }>;
  tool_call_id?: string;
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
  prompt_tokens_details?: {
    cached_tokens?: number;
  };
}

interface OpenRouterChatResponse {
  choices: Array<{
    message: {
      role: string;
      content: string | null;
    };
    finish_reason: string;
  }>;
  usage: OpenRouterUsage;
}

// ---------------------------------------------------------------------------
// Public interfaces
// ---------------------------------------------------------------------------

export interface HalftoneAIClient {
  call(opts: CallOptions): Promise<CallResult>;
  stream(opts: CallOptions): AsyncGenerator<StreamEvent>;
}

export interface CallOptions {
  model: ModelId;
  systemPrompt: string;
  messages: OpenRouterMessage[];
  tools?: OpenRouterTool[];
  maxTokens?: number;
  /** Cache the system prompt block (no-op for providers without caching support) */
  cacheSystem?: boolean;
  /** Stable prefix to cache (e.g., user profile, catalog context) */
  stablePrefix?: string;
}

export interface CallResult {
  text: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    cacheReadTokens: number;
    cacheCreationTokens: number;
    hitRate: number;
  };
}

export type StreamEvent =
  | { type: 'text'; delta: string }
  | { type: 'done'; usage: CallResult['usage'] };

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function buildSystemMessages(
  systemPrompt: string,
  cacheSystem: boolean,
  stablePrefix?: string,
): OpenRouterMessage[] {
  const msgs: OpenRouterMessage[] = [
    {
      role: 'system',
      content: cacheSystem
        ? [{ type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }]
        : systemPrompt,
    },
  ];

  if (stablePrefix) {
    msgs.push({
      role: 'system',
      content: [
        { type: 'text', text: stablePrefix, cache_control: { type: 'ephemeral' } },
      ],
    });
  }

  return msgs;
}

function parseUsage(raw: OpenRouterUsage): CallResult['usage'] {
  const inputTokens = raw.prompt_tokens ?? 0;
  const outputTokens = raw.completion_tokens ?? 0;
  const cacheReadTokens = raw.prompt_tokens_details?.cached_tokens ?? 0;
  const cacheCreationTokens = 0;
  const total = inputTokens + cacheReadTokens + cacheCreationTokens;
  return {
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheCreationTokens,
    hitRate: total > 0 ? cacheReadTokens / total : 0,
  };
}

function getBaseUrl(): string {
  return process.env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1';
}

// ---------------------------------------------------------------------------
// Client factory
// ---------------------------------------------------------------------------

export function createHalftoneAIClient(apiKey?: string): HalftoneAIClient {
  const resolvedKey = apiKey ?? process.env.OPENROUTER_API_KEY ?? '';

  const headers = {
    Authorization: `Bearer ${resolvedKey}`,
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://halftone.fm',
    'X-Title': 'Halftone',
  };

  async function call(opts: CallOptions): Promise<CallResult> {
    const {
      model,
      systemPrompt,
      messages,
      tools,
      maxTokens = 4096,
      cacheSystem = true,
      stablePrefix,
    } = opts;

    const systemMsgs = buildSystemMessages(systemPrompt, cacheSystem, stablePrefix);
    const allMessages: OpenRouterMessage[] = [...systemMsgs, ...messages];

    const body: Record<string, unknown> = {
      model,
      max_tokens: maxTokens,
      messages: allMessages,
      stream: false,
    };

    if (tools && tools.length > 0) {
      body.tools = tools;
    }

    const response = await fetch(`${getBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '(unreadable)');
      throw new Error(`OpenRouter error ${response.status}: ${errText}`);
    }

    const data = (await response.json()) as OpenRouterChatResponse;
    const text = data.choices[0]?.message?.content ?? '';

    return { text, usage: parseUsage(data.usage) };
  }

  async function* stream(opts: CallOptions): AsyncGenerator<StreamEvent> {
    const {
      model,
      systemPrompt,
      messages,
      tools,
      maxTokens = 4096,
      cacheSystem = true,
      stablePrefix,
    } = opts;

    const systemMsgs = buildSystemMessages(systemPrompt, cacheSystem, stablePrefix);
    const allMessages: OpenRouterMessage[] = [...systemMsgs, ...messages];

    const body: Record<string, unknown> = {
      model,
      max_tokens: maxTokens,
      messages: allMessages,
      stream: true,
    };

    if (tools && tools.length > 0) {
      body.tools = tools;
    }

    const response = await fetch(`${getBaseUrl()}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '(unreadable)');
      throw new Error(`OpenRouter stream error ${response.status}: ${errText}`);
    }

    if (!response.body) {
      throw new Error('OpenRouter returned no stream body');
    }

    let finalUsage: OpenRouterUsage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };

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

          let chunk: { choices?: Array<{ delta: { content?: string } }>; usage?: OpenRouterUsage };
          try {
            chunk = JSON.parse(trimmed.slice(6)) as typeof chunk;
          } catch {
            continue;
          }

          if (chunk.usage) finalUsage = chunk.usage;

          for (const choice of chunk.choices ?? []) {
            if (typeof choice.delta.content === 'string' && choice.delta.content) {
              yield { type: 'text', delta: choice.delta.content };
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    yield { type: 'done', usage: parseUsage(finalUsage) };
  }

  return { call, stream };
}

// Default client (for use in eval scripts and Node.js contexts)
export const halftoneAI = createHalftoneAIClient();
