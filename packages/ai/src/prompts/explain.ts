/**
 * "Why am I hearing this?" explainer prompt — versioned as explain/why.v1
 */

export const WHY_EXPLAIN_PROMPT = `Given a recommendation's causal chain, generate a plain-language explanation.

Causal chain: {causal_chain}
Seed track: {seed_title} by {seed_artist}
Recommended: {rec_title} by {rec_artist}
Similarity score: {similarity}
Cluster: {cluster}
Novelty: {novelty}

Write 1-2 warm, specific sentences explaining the recommendation.
Example: "Because you've been playing Big Thief on repeat lately — this is from the same dreamy,
introspective folk-rock cluster you're clearly in the mood for."

Be specific about the musical connection. Don't use generic phrases like "you might like this."`;

export const PLAYLIST_MOOD_PROMPT = `Generate a 5-stage mood arc for a playlist based on this description:
"{mood_description}"

Return JSON array of 5 stages:
[{ "stage": 1, "mood": "string", "energy": 0.0-1.0, "bpm_target": number, "description": "string", "genre_hints": ["string"] }]

The arc should have a narrative shape — don't make all stages identical.
For devastation → defiance: start slow/quiet, build intensity, end powerful.`;
