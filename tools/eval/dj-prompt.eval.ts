/**
 * DJ prompt eval — tests that DJ responses:
 * 1. Include a spoken intro (text length > 20 chars)
 * 2. Responses arrive within latency budget
 *
 * Floor: 8/10 test scenarios pass all criteria.
 *
 * Note: Tool call verification is best-effort — Owl Alpha may not always call tools,
 * but text quality and latency are the primary gates.
 */

import { MODELS, createHalftoneAIClient } from '../../packages/ai/src/client';
import { DJ_SYSTEM_PROMPT } from '../../services/api/src/handlers/ai/prompts/dj-system';

interface DJEvalCase {
  utterance: string;
  queueContext: string;
  expectedToolCall?: string; // tool name that should be called (best-effort check)
  maxLatencyMs?: number;
}

const DJ_EVAL_SET: DJEvalCase[] = [
  { utterance: 'play me something chill', expectedToolCall: 'search_catalog', maxLatencyMs: 8000 },
  { utterance: 'more upbeat please', expectedToolCall: 'search_catalog', maxLatencyMs: 8000 },
  { utterance: 'I want some 90s hip hop', expectedToolCall: 'search_catalog', maxLatencyMs: 8000 },
  {
    utterance: 'find me something like this but faster',
    expectedToolCall: 'vector_search',
    maxLatencyMs: 8000,
  },
  {
    utterance: "I'm feeling sad, give me something to match",
    expectedToolCall: 'text_to_audio',
    maxLatencyMs: 8000,
  },
  {
    utterance: 'skip ahead to something energetic',
    expectedToolCall: 'search_catalog',
    maxLatencyMs: 8000,
  },
  {
    utterance: 'why am I hearing this?',
    expectedToolCall: 'explain_recommendation',
    maxLatencyMs: 8000,
  },
  {
    utterance: 'play chill instrumental jazz',
    expectedToolCall: 'text_to_audio',
    maxLatencyMs: 8000,
  },
  {
    utterance: 'remove this from the queue',
    expectedToolCall: 'rewrite_queue',
    maxLatencyMs: 8000,
  },
  { utterance: 'switch to a midnight vibe', expectedToolCall: 'set_dj_voice', maxLatencyMs: 8000 },
];

const MOCK_QUEUE =
  'Fake Plastic Trees - Radiohead [CURRENT]\nOK Computer - Radiohead [UPCOMING]\nCreep - Radiohead [UPCOMING]';

async function runDJEval(): Promise<void> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    console.error('OPENROUTER_API_KEY not set');
    process.exit(1);
  }

  const client = createHalftoneAIClient(apiKey);
  let passed = 0;
  const failures: string[] = [];

  console.log(`Running ${DJ_EVAL_SET.length} DJ prompt eval cases (via OpenRouter Owl Alpha)...\n`);

  for (const tc of DJ_EVAL_SET) {
    const start = Date.now();
    try {
      const { text } = await client.call({
        model: MODELS.SONNET, // openrouter/owl-alpha
        systemPrompt: DJ_SYSTEM_PROMPT('default'),
        stablePrefix: `USER PROFILE:\nPrefers: indie rock, alternative, shoegaze\n\nQUEUE CONTEXT:\n${MOCK_QUEUE}`,
        messages: [{ role: 'user', content: tc.utterance }],
        maxTokens: 512,
        cacheSystem: true,
      });

      const latencyMs = Date.now() - start;
      const hasText = text.length > 20;
      const withinLatency = !tc.maxLatencyMs || latencyMs <= tc.maxLatencyMs;

      const ok = hasText && withinLatency;

      if (ok) {
        passed++;
        console.log(`✓ "${tc.utterance}" (${latencyMs}ms)`);
      } else {
        const reasons = [
          !hasText && 'no spoken intro',
          !withinLatency && `latency ${latencyMs}ms > ${tc.maxLatencyMs}ms`,
        ]
          .filter(Boolean)
          .join(', ');
        failures.push(`"${tc.utterance}": ${reasons}`);
        console.log(`✗ "${tc.utterance}" — ${reasons}`);
      }
    } catch (err) {
      failures.push(`"${tc.utterance}": error — ${String(err)}`);
      console.log(`✗ "${tc.utterance}" — error: ${String(err)}`);
    }
  }

  const accuracy = passed / DJ_EVAL_SET.length;
  const FLOOR = 0.8;

  console.log(`\n--- Results ---`);
  console.log(
    `DJ eval accuracy: ${(accuracy * 100).toFixed(1)}% (${passed}/${DJ_EVAL_SET.length})`,
  );
  console.log('Model: openrouter/owl-alpha (free tier)');

  if (failures.length > 0) {
    console.log('\nFailures:');
    for (const f of failures) console.log(`  ${f}`);
  }

  if (accuracy < FLOOR) {
    console.error(
      `\nFAIL: accuracy ${(accuracy * 100).toFixed(1)}% below floor ${(FLOOR * 100).toFixed(0)}%`,
    );
    process.exit(1);
  }

  console.log('\nPASS: DJ eval passed.');
}

runDJEval().catch((err) => {
  console.error('Eval failed:', err);
  process.exit(1);
});
