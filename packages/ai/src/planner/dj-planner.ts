/**
 * DJ planner — builds the mood arc for a DJ session
 * Uses Sonnet 4.6 with user profile as cached stable prefix.
 */

import { MODELS, createHalftoneAIClient } from '../client';

interface UserProfile {
  topArtists: string[];
  topGenres: string[];
  currentMood?: string;
  recentTracks: Array<{ title: string; artist: string }>;
  preferredTempo?: 'slow' | 'medium' | 'fast';
}

interface SessionPlan {
  stages: Array<{
    stage: number;
    mood: string;
    energy: number;
    bpmTarget: number | null;
    description: string;
    genreHints: string[];
  }>;
  openingLine: string;
  sessionArc: string;
}

const PLANNER_SYSTEM = `You are a DJ session planner. Given a user's taste profile and optionally their
expressed mood or request, you design a session arc — the narrative shape of the next 45-90 minutes of music.

Return JSON with { stages: [...], openingLine: string, sessionArc: string }
- stages: 4-6 stages, each with { stage, mood, energy (0-1), bpmTarget, description, genreHints }
- openingLine: what the DJ says to open the session (1-2 sentences, warm, specific)
- sessionArc: one-line description of the narrative shape ("nostalgic → energetic → introspective")

Be specific. Reference actual genres and moods, not abstractions.`;

export async function planDJSession(
  profile: UserProfile,
  request?: string,
  apiKey?: string,
): Promise<SessionPlan> {
  const client = createHalftoneAIClient(apiKey);

  // User profile is the stable prefix — cached per session
  const profileSummary = `
TOP ARTISTS: ${profile.topArtists.slice(0, 5).join(', ')}
TOP GENRES: ${profile.topGenres.slice(0, 5).join(', ')}
RECENT TRACKS: ${profile.recentTracks
    .slice(0, 3)
    .map((t) => `${t.title} - ${t.artist}`)
    .join(', ')}
${profile.currentMood ? `MOOD: ${profile.currentMood}` : ''}
${profile.preferredTempo ? `PREFERRED TEMPO: ${profile.preferredTempo}` : ''}
  `.trim();

  const userMessage = request
    ? `Design a DJ session arc for this user. The user's current request: "${request}"`
    : 'Design a DJ session arc for this user based on their taste profile.';

  const { text } = await client.call({
    model: MODELS.SONNET,
    systemPrompt: PLANNER_SYSTEM,
    messages: [{ role: 'user', content: userMessage }],
    stablePrefix: profileSummary,
    maxTokens: 1024,
    cacheSystem: true,
  });

  try {
    return JSON.parse(text) as SessionPlan;
  } catch {
    return {
      stages: [],
      openingLine: "Let's find something good.",
      sessionArc: 'eclectic',
    };
  }
}
