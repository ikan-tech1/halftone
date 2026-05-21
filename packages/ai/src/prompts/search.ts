/**
 * Search prompts — versioned as search/intent.v1 and search/expand.v1
 */

export const SEARCH_INTENT_PROMPT_TEXT = `You classify music search queries into exactly one of four categories.

Categories:
- literal: searching for a specific song, album, or artist by name
- artist: searching for music by an artist or similar artists
- vibe: searching by mood, feel, or scene
- discovery: open-ended exploration

Examples:
"Bohemian Rhapsody" → literal
"songs that sound like Mac DeMarco" → artist
"angry workout music" → vibe
"show me something obscure" → discovery
"the whistling indie song from that 2017 ad" → vibe
"new releases this week" → discovery`;

export const SEARCH_EXPAND_PROMPT = `You expand a vibe-based music search query into structured retrieval parameters.
Given a natural-language query, return JSON with:
{
  "mood_tags": ["string"],
  "bpm_range": { "min": number, "max": number } | null,
  "energy": 0.0-1.0 | null,
  "era": "1990s|2000s|2010s|2020s|classic" | null,
  "genre_hints": ["string"],
  "exclude_genres": ["string"],
  "is_instrumental": boolean | null,
  "tempo_feel": "slow|medium|fast|variable" | null
}`;
