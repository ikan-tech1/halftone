/**
 * Track card generation prompt — versioned as card/tell_me_about.v1
 *
 * CACHE RULE: Per-track output is immutable — generated once, stored in track_card,
 * served forever. This is the most important cache in the system.
 * NEVER call this per-listen. See ARCHITECTURE.md §4.3.
 */

export function TRACK_CARD_PROMPT(track: {
  title: string;
  artist: string;
  album?: string;
  year?: number;
  bpm?: number;
  key?: string;
  danceability?: number;
  instrumentalness?: number;
  moodTags?: string[];
}): string {
  const meta = [
    track.album && `Album: ${track.album}`,
    track.year && `Year: ${track.year}`,
    track.bpm && `BPM: ${track.bpm}`,
    track.key && `Key: ${track.key}`,
    track.moodTags?.length && `Mood: ${track.moodTags.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n');

  return `Generate a rich, factual music card for "${track.title}" by ${track.artist}.
${meta ? `\nAudio features:\n${meta}` : ''}

Return a JSON object with these fields:
{
  "biography": "2-3 sentence artist context — career moment, sound, significance",
  "track_story": "2-3 sentences about this specific track — when/why it was made, what makes it special",
  "samples": ["list of samples used in this track, if any"],
  "similar_artists": ["3-5 artists listeners also enjoy"],
  "similar_tracks": ["3-5 tracks with similar feel"],
  "mood": "single descriptive phrase",
  "best_for": "one-line listen occasion ('late night drives', 'focused work', 'dancing alone in your kitchen')",
  "lyric_highlight": "the most striking or meaningful lyric, or null if instrumental"
}

RULES:
- Only include facts you are confident about. If uncertain, omit.
- Do not hallucinate sample sources, chart positions, or collaborators.
- best_for must be specific and evocative — not generic.
- Return valid JSON only — no markdown fences.`;
}

export function TRACK_CARD_SYSTEM(): string {
  return `You are a music expert generating concise, accurate track information cards.
You write like a knowledgeable music-journalist friend — warm, specific, never pretentious.
You only state facts you are confident about. You never hallucinate.
Always return valid JSON matching the requested schema.`;
}
