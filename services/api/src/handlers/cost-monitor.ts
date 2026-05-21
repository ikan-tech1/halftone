/**
 * Daily cost monitoring cron — ARCHITECTURE.md §10.4
 *
 * Runs at midnight UTC via Cloudflare Cron Trigger.
 * Posts daily summary to Slack #cost-alerts.
 *
 * Thresholds:
 *   - Alert: $50/day
 *   - Panic: $200/day (+ downgrades Sonnet → Haiku via circuit-breaker)
 *
 * Cost attribution per feature via `feature` tag on every Claude call.
 * Cache-hit-rate dashboard: track_card, recommendation, nl_search.
 *
 * KV key schema:
 *   cost:tokens:YYYY-MM-DD  — raw token counter written by ai/router.ts
 *   cost:YYYY-MM-DD         — full DailyCostSummary written by this cron
 *   cost-history:YYYY-MM-DD — 90-day historical archive
 */

export interface CostEnv {
  ANTHROPIC_API_KEY: string;
  SLACK_WEBHOOK_URL?: string;
  KV: KVNamespace;
}

interface DailyCostSummary {
  date: string;
  totalInputTokens: number;
  totalOutputTokens: number;
  cacheReadTokens: number;
  estimatedCostUsd: number;
  byFeature: Record<string, { inputTokens: number; outputTokens: number }>;
  cacheHitRate: {
    trackCard: number;
    nlSearch: number;
    overall: number;
  };
}

// Token cost constants (USD per 1M tokens, as of April 2026)
const HAIKU_INPUT_COST = 1.0 / 1_000_000;
const HAIKU_OUTPUT_COST = 5.0 / 1_000_000;
const SONNET_INPUT_COST = 3.0 / 1_000_000;
const SONNET_OUTPUT_COST = 15.0 / 1_000_000;
const CACHE_READ_MULTIPLIER = 0.1; // cache reads are ~90% cheaper

const ALERT_THRESHOLD_USD = 50;
const PANIC_THRESHOLD_USD = 200;

export async function runDailyCostReport(env: CostEnv): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);

  // Read the feature-level summary (written by recordFeatureCost, if called)
  const statsKey = `cost:${today}`;
  const rawStats = await env.KV.get<DailyCostSummary>(statsKey, 'json');

  // Also read the raw token counter written by ai/router.ts (KV-backed circuit-breaker)
  // This is the primary cost signal since callClaude/streamClaude always write it.
  const rawTokenCount = await env.KV.get(`cost:tokens:${today}`, { type: 'text' });
  const routerTokens = rawTokenCount ? Number(rawTokenCount) : 0;

  const summary: DailyCostSummary = rawStats ?? {
    date: today,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    cacheReadTokens: 0,
    estimatedCostUsd: 0,
    byFeature: {},
    cacheHitRate: { trackCard: 0, nlSearch: 0, overall: 0 },
  };

  // If the feature-level summary has no data but the router counter does,
  // synthesize a coarse estimate from the raw token count. This ensures the
  // Slack report always contains real data even when recordFeatureCost is not
  // wired to individual routes (it fires every time callClaude/streamClaude run).
  if (summary.totalInputTokens === 0 && routerTokens > 0) {
    // Assume a Sonnet-weighted average (conservative — worst-case cost)
    summary.totalInputTokens = routerTokens;
    summary.estimatedCostUsd = routerTokens * SONNET_INPUT_COST;
  }

  const alert = summary.estimatedCostUsd >= ALERT_THRESHOLD_USD;
  const panic = summary.estimatedCostUsd >= PANIC_THRESHOLD_USD;

  const message = buildSlackMessage(summary, alert, panic, routerTokens);

  if (env.SLACK_WEBHOOK_URL) {
    try {
      const slackResp = await fetch(env.SLACK_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message }),
      });
      if (!slackResp.ok) {
        console.error('[cost-monitor] Slack notification failed:', slackResp.status);
      }
    } catch (err) {
      // Slack notification failure is non-fatal — log it so we can debug
      console.error('[cost-monitor] Slack fetch error:', err);
    }
  }

  // Store the final summary in KV for the dashboard and history
  const dashKey = `cost-history:${today}`;
  await env.KV.put(dashKey, JSON.stringify(summary), {
    expirationTtl: 60 * 60 * 24 * 90, // 90-day history
  });

  // Also update the mutable daily stats key so getCostDashboard shows today's data
  await env.KV.put(statsKey, JSON.stringify(summary), {
    expirationTtl: 60 * 60 * 48, // 48h safety window
  });
}

function buildSlackMessage(
  summary: DailyCostSummary,
  alert: boolean,
  panic: boolean,
  routerTokens = 0,
): string {
  const emoji = panic ? '🔴 PANIC' : alert ? '🟡 ALERT' : '✅ OK';
  const cost = summary.estimatedCostUsd.toFixed(2);

  const featureLines = Object.entries(summary.byFeature)
    .sort(([, a], [, b]) => b.inputTokens - a.inputTokens)
    .slice(0, 5)
    .map(
      ([feature, stats]) =>
        `  • ${feature}: ${stats.inputTokens.toLocaleString()} in / ${stats.outputTokens.toLocaleString()} out`,
    )
    .join('\n');

  return `${emoji} Halftone AI Cost Report — ${summary.date}

*Estimated Daily Cost:* $${cost} USD
*Threshold:* Alert $${ALERT_THRESHOLD_USD} / Panic $${PANIC_THRESHOLD_USD}

*Token Usage:*
  • Input (uncached): ${summary.totalInputTokens.toLocaleString()}
  • Cache reads: ${summary.cacheReadTokens.toLocaleString()}
  • Output: ${summary.totalOutputTokens.toLocaleString()}
  • Overall cache hit rate: ${(summary.cacheHitRate.overall * 100).toFixed(1)}%
  • Track card cache hit rate: ${(summary.cacheHitRate.trackCard * 100).toFixed(1)}%
  • NL search cache hit rate: ${(summary.cacheHitRate.nlSearch * 100).toFixed(1)}%

*Top Features by Token Count:*
${featureLines || '  (no data)'}
${panic ? '\n⚠️ CIRCUIT BREAKER ACTIVE: Sonnet → Haiku downgrade triggered' : ''}
*Router token counter (KV):* ${routerTokens.toLocaleString()} total tokens today`;
}

// Called by each Worker request to accumulate cost data in KV
export async function recordFeatureCost(
  env: CostEnv,
  feature: string,
  usage: {
    inputTokens: number;
    outputTokens: number;
    cacheReadInputTokens?: number;
    cacheCreationInputTokens?: number;
    model: string;
  },
): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const statsKey = `cost:${today}`;

  // Atomic update using KV's read-modify-write (no transactions in KV, best-effort)
  const current = (await env.KV.get<DailyCostSummary>(statsKey, 'json')) ?? {
    date: today,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    cacheReadTokens: 0,
    estimatedCostUsd: 0,
    byFeature: {},
    cacheHitRate: { trackCard: 0, nlSearch: 0, overall: 0 },
  };

  current.totalInputTokens += usage.inputTokens;
  current.totalOutputTokens += usage.outputTokens;
  current.cacheReadTokens += usage.cacheReadInputTokens ?? 0;

  // Rough cost estimate
  const isHaiku = usage.model.includes('haiku');
  const inputCost = isHaiku ? HAIKU_INPUT_COST : SONNET_INPUT_COST;
  const outputCost = isHaiku ? HAIKU_OUTPUT_COST : SONNET_OUTPUT_COST;

  current.estimatedCostUsd +=
    usage.inputTokens * inputCost +
    (usage.cacheReadInputTokens ?? 0) * inputCost * CACHE_READ_MULTIPLIER +
    usage.outputTokens * outputCost;

  if (!current.byFeature[feature]) {
    current.byFeature[feature] = { inputTokens: 0, outputTokens: 0 };
  }
  current.byFeature[feature].inputTokens += usage.inputTokens;
  current.byFeature[feature].outputTokens += usage.outputTokens;

  // Update cache hit rates
  const totalInput = current.totalInputTokens + current.cacheReadTokens;
  current.cacheHitRate.overall = totalInput > 0 ? current.cacheReadTokens / totalInput : 0;

  await env.KV.put(statsKey, JSON.stringify(current), {
    expirationTtl: 60 * 60 * 48, // 48h for safety
  });
}

// GET /admin/cost-dashboard (internal only)
export async function getCostDashboard(env: CostEnv): Promise<DailyCostSummary[]> {
  const days: DailyCostSummary[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    const summary = await env.KV.get<DailyCostSummary>(`cost-history:${d}`, 'json');
    if (summary) days.push(summary);
  }
  return days;
}
