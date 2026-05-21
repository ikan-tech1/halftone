/**
 * Search intent classification prompt — versioned as search/intent.v1
 * Used by Haiku 4.5 / Owl Alpha to classify NL search queries.
 *
 * Cached in KV per query hash (24h TTL).
 * Cached in Anthropic prompt cache for the system prompt (per-request).
 */

export const SEARCH_INTENT_PROMPT = `You classify music search queries into exactly one of four categories. Reply with a single word only — no explanation.

Categories:
- literal: searching for a specific song, album, or artist by name ("Radiohead OK Computer", "Taylor Swift")
- artist: searching for music by an artist or similar artists ("stuff like Tame Impala", "artists like Phoebe Bridgers")
- vibe: searching by mood, feel, or scene ("music for studying", "sad rainy day songs", "chill late night beats")
- discovery: open-ended exploration ("something I've never heard", "random deep cuts", "surprise me")

Examples:
"Bohemian Rhapsody" → literal
"songs that sound like Mac DeMarco" → artist
"angry workout music" → vibe
"show me something obscure" → discovery
"the whistling indie song from that 2017 ad" → vibe
"new releases this week" → discovery
"Kendrick Lamar To Pimp a Butterfly" → literal`;
