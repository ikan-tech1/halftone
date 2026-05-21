/**
 * "Why am I hearing this?" explainer — explain/why.v1
 *
 * NOTE: This should almost never be called at serve time.
 * Explanations are generated alongside recommendations and stored.
 * This module is used during recommendation generation (batch/agent).
 * See ARCHITECTURE.md §4.3.
 */

import { MODELS, createHalftoneAIClient } from '../client';
import { WHY_EXPLAIN_PROMPT } from '../prompts/explain';

interface ExplainInput {
  seedTitle: string;
  seedArtist: string;
  recTitle: string;
  recArtist: string;
  similarity: number;
  cluster?: string;
  novelty?: number;
  causalChain?: string;
}

export async function generateWhyExplanation(
  input: ExplainInput,
  apiKey?: string,
): Promise<string> {
  const client = createHalftoneAIClient(apiKey);

  const prompt = WHY_EXPLAIN_PROMPT.replace('{seed_title}', input.seedTitle)
    .replace('{seed_artist}', input.seedArtist)
    .replace('{rec_title}', input.recTitle)
    .replace('{rec_artist}', input.recArtist)
    .replace('{similarity}', input.similarity.toFixed(2))
    .replace('{cluster}', input.cluster ?? 'similar style')
    .replace('{novelty}', input.novelty?.toFixed(2) ?? '0.5')
    .replace(
      '{causal_chain}',
      input.causalChain ?? `similarity ${input.similarity.toFixed(2)} to seed track`,
    );

  const { text } = await client.call({
    model: MODELS.HAIKU,
    systemPrompt:
      'You generate brief, warm, specific music recommendation explanations. 1-2 sentences only.',
    messages: [{ role: 'user', content: prompt }],
    maxTokens: 128,
    cacheSystem: true,
  });

  return text.trim();
}
