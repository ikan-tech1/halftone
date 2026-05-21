/**
 * @halftone/ai — Anthropic SDK wrapper with tiered routing and prompt caching.
 *
 * This package is the client-side entry point for AI features.
 * It wraps the Anthropic SDK per claude-api skill defaults:
 *   - Prompt caching (cache_control breakpoints)
 *   - Streaming by default for planning/reactive tiers
 *   - Model routing: Haiku 4.5 / Sonnet 4.6 / Opus 4.7
 *
 * NOTE: The actual LLM calls happen in services/api (Cloudflare Worker).
 * This client is used ONLY for:
 *   - Direct SDK usage in Node.js scripts (ingest, eval, batch jobs)
 *   - The @halftone/ai package that tools/eval imports
 * Browser clients call through the HTTP API; they don't use this directly.
 */

import Anthropic from '@anthropic-ai/sdk';

export const MODELS = {
  HAIKU: 'claude-haiku-4-5',
  SONNET: 'claude-sonnet-4-6',
  OPUS: 'claude-opus-4-7',
} as const;

export type ModelId = (typeof MODELS)[keyof typeof MODELS];

export interface HalftoneAIClient {
  anthropic: Anthropic;
  call(opts: CallOptions): Promise<CallResult>;
  stream(opts: CallOptions): AsyncGenerator<StreamEvent>;
}

export interface CallOptions {
  model: ModelId;
  systemPrompt: string;
  messages: Anthropic.MessageParam[];
  tools?: Anthropic.Tool[];
  maxTokens?: number;
  /** Cache the system prompt block */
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

function buildSystemBlocks(
  systemPrompt: string,
  cacheSystem: boolean,
  stablePrefix?: string,
): Anthropic.Messages.TextBlockParam[] {
  const blocks: Anthropic.Messages.TextBlockParam[] = [
    {
      type: 'text',
      text: systemPrompt,
      ...(cacheSystem ? { cache_control: { type: 'ephemeral' } } : {}),
    } as Anthropic.Messages.TextBlockParam,
  ];

  if (stablePrefix) {
    blocks.push({
      type: 'text',
      text: stablePrefix,
      cache_control: { type: 'ephemeral' },
    } as Anthropic.Messages.TextBlockParam);
  }

  return blocks;
}

function parseUsage(usage: Anthropic.Usage): CallResult['usage'] {
  const usageAny = usage as unknown as Record<string, number>;
  const cacheReadTokens = usageAny.cache_read_input_tokens ?? 0;
  const cacheCreationTokens = usageAny.cache_creation_input_tokens ?? 0;
  const inputTokens = usage.input_tokens;
  const outputTokens = usage.output_tokens;
  const total = inputTokens + cacheReadTokens + cacheCreationTokens;
  return {
    inputTokens,
    outputTokens,
    cacheReadTokens,
    cacheCreationTokens,
    hitRate: total > 0 ? cacheReadTokens / total : 0,
  };
}

export function createHalftoneAIClient(apiKey?: string): HalftoneAIClient {
  const anthropic = new Anthropic({ apiKey: apiKey ?? process.env.ANTHROPIC_API_KEY });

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
    const system = buildSystemBlocks(systemPrompt, cacheSystem, stablePrefix);

    const params: Anthropic.MessageCreateParamsNonStreaming = {
      model,
      max_tokens: maxTokens,
      system,
      messages,
      ...(tools ? { tools } : {}),
    };

    // Opus 4.7: adaptive thinking for complex reasoning
    if (model === MODELS.OPUS) {
      (params as unknown as Record<string, unknown>).thinking = { type: 'adaptive' };
    }

    const response = await anthropic.messages.create(params);
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('');

    return { text, usage: parseUsage(response.usage) };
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
    const system = buildSystemBlocks(systemPrompt, cacheSystem, stablePrefix);

    const s = anthropic.messages.stream({
      model,
      max_tokens: maxTokens,
      system,
      messages,
      ...(tools ? { tools } : {}),
    });

    for await (const event of s) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        yield { type: 'text', delta: event.delta.text };
      }
    }

    const finalMsg = await s.finalMessage();
    yield { type: 'done', usage: parseUsage(finalMsg.usage) };
  }

  return { anthropic, call, stream };
}

// Default client (for use in eval scripts and Node.js contexts)
export const halftoneAI = createHalftoneAIClient();
