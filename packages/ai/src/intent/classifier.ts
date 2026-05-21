/**
 * Search intent classifier — maps NL queries to structured intent
 * Uses Haiku 4.5 (reactive tier) with cached system prompt.
 */

import { MODELS, createHalftoneAIClient } from '../client';
import { SEARCH_INTENT_PROMPT_TEXT } from '../prompts/search';

export type SearchIntent = 'literal' | 'vibe' | 'artist' | 'discovery';

export interface ClassifyResult {
  intent: SearchIntent;
  confidence: number;
  expansions?: string[];
}

const _intentPrompt = `${SEARCH_INTENT_PROMPT_TEXT}

Also provide a confidence score 0-1 and optional query expansions.
Return JSON: { "intent": "literal|vibe|artist|discovery", "confidence": 0.0-1.0, "expansions": ["..."] }`;

export async function classifySearchIntent(
  query: string,
  apiKey?: string,
): Promise<ClassifyResult> {
  const client = createHalftoneAIClient(apiKey);

  const { text } = await client.call({
    model: MODELS.HAIKU,
    systemPrompt: _intentPrompt,
    messages: [{ role: 'user', content: query }],
    maxTokens: 128,
    cacheSystem: true,
  });

  try {
    const parsed = JSON.parse(text) as ClassifyResult;
    return {
      intent: parsed.intent ?? 'literal',
      confidence: parsed.confidence ?? 0.5,
      expansions: parsed.expansions ?? [],
    };
  } catch {
    return { intent: 'literal', confidence: 0.5 };
  }
}
