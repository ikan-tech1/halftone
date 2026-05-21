/**
 * Prompt cache hit-rate integration test
 *
 * Acceptance gate #3: Sonnet 4.6 prompt cache hit-rate on user-profile cache > 80%
 * on the 2nd+ request in a session.
 *
 * How it works:
 * 1. Send 5 identical DJ requests with the same system prompt + stable prefix
 * 2. Check that requests 2-5 have cache_read_input_tokens > 80% of total input
 *
 * See ARCHITECTURE.md §4.3, claude-api skill prompt caching guidance.
 */

import Anthropic from "@anthropic-ai/sdk";
import { MODELS } from "../../packages/ai/src/client";
import { DJ_SYSTEM_PROMPT } from "../../services/api/src/handlers/ai/prompts/dj-system";

const USER_PROFILE_STABLE = `USER PROFILE:
Top Artists: Radiohead, Portishead, Massive Attack, Bjork, PJ Harvey
Top Genres: trip-hop, alternative rock, art rock, post-punk
Recent Tracks: Karma Police - Radiohead, Glory Box - Portishead, Teardrop - Massive Attack
Preferred Tempo: medium`;

async function runCacheHitRateTest(): Promise<void> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("ANTHROPIC_API_KEY not set");
    process.exit(1);
  }

  const client = new Anthropic({ apiKey });

  const systemBlocks = [
    {
      type: "text" as const,
      text: DJ_SYSTEM_PROMPT("default"),
      cache_control: { type: "ephemeral" as const },
    },
    {
      type: "text" as const,
      text: USER_PROFILE_STABLE,
      cache_control: { type: "ephemeral" as const },
    },
  ];

  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: "Play me something chill and introspective." },
  ];

  const N_REQUESTS = 5;
  let totalHitRate = 0;
  let requestsWithCache = 0;

  console.log(`Sending ${N_REQUESTS} identical requests to test cache hit rate...\n`);

  for (let i = 0; i < N_REQUESTS; i++) {
    const response = await client.messages.create({
      model: MODELS.SONNET,
      max_tokens: 256,
      system: systemBlocks,
      messages,
    });

    const usage = response.usage as Anthropic.Usage & {
      cache_read_input_tokens?: number;
      cache_creation_input_tokens?: number;
    };

    const cacheRead = usage.cache_read_input_tokens ?? 0;
    const cacheCreate = usage.cache_creation_input_tokens ?? 0;
    const totalInput = usage.input_tokens + cacheRead + cacheCreate;
    const hitRate = totalInput > 0 ? cacheRead / totalInput : 0;

    if (i > 0) {
      // Skip first request (cache write; can't read yet)
      totalHitRate += hitRate;
      requestsWithCache++;
    }

    console.log(
      `Request ${i + 1}: input=${usage.input_tokens} cache_read=${cacheRead} cache_create=${cacheCreate} hit_rate=${(hitRate * 100).toFixed(1)}%`
    );
  }

  const avgHitRate = requestsWithCache > 0 ? totalHitRate / requestsWithCache : 0;
  const FLOOR = 0.80;

  console.log(`\nAverage hit rate (requests 2-${N_REQUESTS}): ${(avgHitRate * 100).toFixed(1)}%`);

  if (avgHitRate < FLOOR) {
    console.error(`\nFAIL: Cache hit rate ${(avgHitRate * 100).toFixed(1)}% below floor ${(FLOOR * 100).toFixed(0)}%`);
    console.error("Check for silent invalidators — see shared/prompt-caching.md");
    process.exit(1);
  }

  console.log(`\nPASS: Cache hit rate meets the >80% floor.`);
}

runCacheHitRateTest().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
