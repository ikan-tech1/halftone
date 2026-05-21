/**
 * AI-4 — DJ tool schema tests for queue-mutation tools.
 *
 * Verifies the rewrite_queue / add_to_queue / take_me_somewhere tool
 * definitions exposed by buildDJTools() so the planner can call them via
 * OpenRouter function-calling without schema drift.
 */

import { describe, expect, it } from 'vitest';
import { buildAgentTools, buildDJTools } from '../handlers/ai/tools/dj-tools';

describe('buildDJTools — AI-4 queue mutation surface', () => {
  const tools = buildDJTools();
  const names = tools.map((t) => t.function.name);

  it('exposes the three AI-4 wedge tools', () => {
    expect(names).toContain('rewrite_queue');
    expect(names).toContain('add_to_queue');
    expect(names).toContain('take_me_somewhere');
  });

  it('rewrite_queue accepts both diff and filter+action modes', () => {
    const t = tools.find((t) => t.function.name === 'rewrite_queue');
    expect(t).toBeDefined();
    const props = t?.function.parameters.properties as Record<string, unknown>;
    expect(props).toHaveProperty('diff');
    expect(props).toHaveProperty('filter');
    expect(props).toHaveProperty('action');
    // Action must enumerate the two semantics the brief spec'd
    const action = props.action as { enum?: string[] };
    expect(action.enum).toEqual(['replace', 'after-current']);
  });

  it('add_to_queue requires trackIds and validates position enum', () => {
    const t = tools.find((t) => t.function.name === 'add_to_queue');
    expect(t).toBeDefined();
    const params = t?.function.parameters as {
      required?: string[];
      properties: Record<string, { type?: string; enum?: string[] }>;
    };
    expect(params?.required).toContain('trackIds');
    expect(params?.properties.position?.enum).toEqual(['next', 'end']);
  });

  it('take_me_somewhere requires destination and steps in [5, 20]', () => {
    const t = tools.find((t) => t.function.name === 'take_me_somewhere');
    expect(t).toBeDefined();
    const params = t?.function.parameters as {
      required?: string[];
      properties: Record<string, { minimum?: number; maximum?: number; default?: number }>;
    };
    expect(params?.required).toContain('destination');
    expect(params?.properties.steps?.minimum).toBe(5);
    expect(params?.properties.steps?.maximum).toBe(20);
    expect(params?.properties.steps?.default).toBe(10);
  });

  it('keeps the original lower-level tools available alongside AI-4 ones', () => {
    expect(names).toContain('search_catalog');
    expect(names).toContain('vector_search');
    expect(names).toContain('explain_recommendation');
    expect(names).toContain('play_now');
    expect(names).toContain('enqueue_next');
  });
});

describe('buildAgentTools — superset', () => {
  it('includes every DJ tool plus the agent-only extensions', () => {
    const djNames = buildDJTools().map((t) => t.function.name);
    const agentNames = buildAgentTools().map((t) => t.function.name);
    for (const n of djNames) {
      expect(agentNames).toContain(n);
    }
    expect(agentNames).toContain('embed_query');
    expect(agentNames).toContain('cluster_summarize');
    expect(agentNames).toContain('bandsintown_search');
  });
});
