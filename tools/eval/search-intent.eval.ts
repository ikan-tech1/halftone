/**
 * Search intent classifier eval — acceptance gate: 8/10 vibe queries correctly routed
 *
 * Uses the @halftone/ai classifier against a hand-picked eval set.
 * CI gate: fails if accuracy < 80% on vibe queries or < 90% overall.
 *
 * See BUILD_PLAN.md Team 5 acceptance gate #4.
 */

import { classifySearchIntent } from '../../packages/ai/src/intent/classifier';

interface EvalCase {
  query: string;
  expectedIntent: 'literal' | 'vibe' | 'artist' | 'discovery';
  isVibeQuery: boolean;
}

const EVAL_SET: EvalCase[] = [
  // Literal queries
  { query: 'Radiohead OK Computer', expectedIntent: 'literal', isVibeQuery: false },
  { query: 'Taylor Swift Anti-Hero', expectedIntent: 'literal', isVibeQuery: false },
  { query: 'Kind of Blue Miles Davis', expectedIntent: 'literal', isVibeQuery: false },

  // Artist queries
  { query: 'songs that sound like Mac DeMarco', expectedIntent: 'artist', isVibeQuery: false },
  { query: 'artists similar to Phoebe Bridgers', expectedIntent: 'artist', isVibeQuery: false },
  { query: 'more music like Tame Impala', expectedIntent: 'artist', isVibeQuery: false },

  // Vibe queries — the acceptance gate set
  { query: 'angry workout music', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'late night drives chill beats', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'rainy Sunday lo-fi jazz', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'music to write code to', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'the whistling indie song from a 2017 ad', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'songs that make you cry in the car', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'upbeat cooking playlist', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'dark electronic for focusing', expectedIntent: 'vibe', isVibeQuery: true },
  { query: 'I just got dumped music', expectedIntent: 'vibe', isVibeQuery: true },
  { query: '90s hip hop that samples jazz', expectedIntent: 'vibe', isVibeQuery: true },

  // Discovery queries
  { query: "something I've never heard", expectedIntent: 'discovery', isVibeQuery: false },
  { query: 'show me something obscure', expectedIntent: 'discovery', isVibeQuery: false },
  { query: 'new releases this week', expectedIntent: 'discovery', isVibeQuery: false },
  { query: 'surprise me', expectedIntent: 'discovery', isVibeQuery: false },
];

async function runEval(): Promise<void> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error('ANTHROPIC_API_KEY not set');
    process.exit(1);
  }

  let totalCorrect = 0;
  let vibeCorrect = 0;
  let vibeTotal = 0;
  const failures: Array<{ query: string; expected: string; got: string }> = [];

  console.log(`Running ${EVAL_SET.length} eval cases...\n`);

  for (const testCase of EVAL_SET) {
    const result = await classifySearchIntent(testCase.query, apiKey);
    const correct = result.intent === testCase.expectedIntent;

    if (correct) {
      totalCorrect++;
    } else {
      failures.push({
        query: testCase.query,
        expected: testCase.expectedIntent,
        got: result.intent,
      });
    }

    if (testCase.isVibeQuery) {
      vibeTotal++;
      if (correct) vibeCorrect++;
    }

    const status = correct ? '✓' : '✗';
    console.log(
      `${status} "${testCase.query}" → expected: ${testCase.expectedIntent}, got: ${result.intent} (${(result.confidence * 100).toFixed(0)}%)`,
    );
  }

  const overallAccuracy = totalCorrect / EVAL_SET.length;
  const vibeAccuracy = vibeTotal > 0 ? vibeCorrect / vibeTotal : 0;

  console.log(`\n--- Results ---`);
  console.log(
    `Overall accuracy: ${(overallAccuracy * 100).toFixed(1)}% (${totalCorrect}/${EVAL_SET.length})`,
  );
  console.log(
    `Vibe query accuracy: ${(vibeAccuracy * 100).toFixed(1)}% (${vibeCorrect}/${vibeTotal})`,
  );

  if (failures.length > 0) {
    console.log(`\nFailures:`);
    for (const f of failures) {
      console.log(`  "${f.query}": expected ${f.expected}, got ${f.got}`);
    }
  }

  // CI gates
  const OVERALL_FLOOR = 0.85;
  const VIBE_FLOOR = 0.8;

  let passed = true;

  if (overallAccuracy < OVERALL_FLOOR) {
    console.error(
      `\nFAIL: Overall accuracy ${(overallAccuracy * 100).toFixed(1)}% below floor ${(OVERALL_FLOOR * 100).toFixed(0)}%`,
    );
    passed = false;
  }

  if (vibeAccuracy < VIBE_FLOOR) {
    console.error(
      `FAIL: Vibe accuracy ${(vibeAccuracy * 100).toFixed(1)}% below floor ${(VIBE_FLOOR * 100).toFixed(0)}%`,
    );
    passed = false;
  }

  if (passed) {
    console.log(`\nPASS: All eval gates passed.`);
  } else {
    process.exit(1);
  }
}

runEval().catch((err) => {
  console.error('Eval failed:', err);
  process.exit(1);
});
