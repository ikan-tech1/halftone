/**
 * POST /api/playlist/cover
 *
 * AI playlist cover proposals — Vercel Edge Function
 * Replaces services/api/src/routes/playlist/cover.ts
 *
 * Returns 3 cover options: procedural (always) + optional image gen when
 * OPENROUTER_IMAGE_MODEL is set.
 */

import {
  CORS_HEADERS,
  callOwl,
  errorResponse,
  jsonResponse,
  lruGet,
  lruSet,
} from '../_lib/openrouter';
import { BUDGET_LLM_MS, BUDGET_TOTAL_MS, withTimeout } from '../_lib/timeout';

export const config = { runtime: 'edge' };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TrackHint {
  title: string;
  artist: string;
  artworkUrl?: string;
  vibrant?: string;
  mood?: string;
}

interface ImageCover {
  kind: 'image';
  url: string;
  prompt: string;
}

interface ProceduralCover {
  kind: 'procedural';
  palette: readonly [string, string, string];
  halftone: 'tight' | 'medium' | 'loose';
  composition: 'stack' | 'crescent' | 'split' | 'orb';
}

type CoverProposal = ImageCover | ProceduralCover;

interface CoverResponse {
  proposals: CoverProposal[];
  cached: boolean;
}

// ---------------------------------------------------------------------------
// Brand palettes (risograph-friendly)
// ---------------------------------------------------------------------------

const PALETTES: ReadonlyArray<readonly [string, string, string]> = [
  ['#E2A93B', '#1E3FFF', '#0B0A07'],
  ['#FF4D2E', '#3B0F4A', '#F4EFE6'],
  ['#5B1A1A', '#C8FF00', '#0B0A07'],
  ['#FF5B5B', '#1E3FFF', '#F4EFE6'],
  ['#3B0F4A', '#E2A93B', '#F4EFE6'],
] as const;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function hashCover(title: string, tracks: TrackHint[]): string {
  const canonical = tracks
    .map((t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}`)
    .sort()
    .join('|');
  const full = `${title}::${canonical}`;
  let hash = 0;
  for (let i = 0; i < full.length; i++) {
    hash = (hash << 5) - hash + full.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash).toString(36);
}

const COVER_PROMPT_SYSTEM = `You write image-generation prompts for risograph-style album covers.

Constraints for every prompt:
- Risograph print, two-colour or three-colour separation
- Halftone dot texture visible at close range
- Bold geometric composition — no portraits, no text
- No drop shadows, no gradients
- 1024×1024 square crop

Return ONLY the prompt as a single line. No preamble, no quotes.`;

function buildProceduralProposals(tracks: TrackHint[]): ProceduralCover[] {
  const moodSeed = tracks.map((t) => t.mood ?? '').join('|').length;
  const userColors = tracks.map((t) => t.vibrant).filter((v): v is string => !!v);

  const variants: ProceduralCover[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = (moodSeed + i) % PALETTES.length;
    const palette = PALETTES[idx] as readonly [string, string, string];
    const composedPalette: readonly [string, string, string] = userColors[i]
      ? ([userColors[i] as string, palette[1], palette[2]] as const)
      : palette;
    const halftones: ProceduralCover['halftone'][] = ['tight', 'medium', 'loose'];
    const compositions: ProceduralCover['composition'][] = ['stack', 'crescent', 'split', 'orb'];
    variants.push({
      kind: 'procedural',
      palette: composedPalette,
      halftone: halftones[i % halftones.length],
      composition: compositions[(moodSeed + i) % compositions.length],
    });
  }
  return variants;
}

async function generateImageCover(title: string, moodHint: string): Promise<ImageCover | null> {
  const imageModel = process.env.OPENROUTER_IMAGE_MODEL;
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!imageModel || !apiKey) return null;

  let prompt: string;
  try {
    const text = await withTimeout(
      callOwl({
        messages: [
          {
            role: 'user',
            content: `Cover for a playlist called "${title}". Mood: ${moodHint}. Return the image-gen prompt now.`,
          },
        ],
        systemPrompt: COVER_PROMPT_SYSTEM,
        maxTokens: 120,
      }),
      BUDGET_LLM_MS,
    );
    prompt = text.trim().replace(/^["']|["']$/g, '');
    if (!prompt) return null;
  } catch {
    return null;
  }

  try {
    const resp = await withTimeout(
      fetch('https://openrouter.ai/api/v1/images/generations', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://halftone.fm',
          'X-Title': 'Halftone',
        },
        body: JSON.stringify({ model: imageModel, prompt, size: '1024x1024', n: 1 }),
        signal: AbortSignal.timeout(BUDGET_LLM_MS),
      }),
      BUDGET_LLM_MS,
      null as Response | null,
    );
    if (!resp?.ok) return null;
    const data = (await resp.json()) as { data?: Array<{ url?: string }> };
    const url = data.data?.[0]?.url;
    if (!url) return null;
    return { kind: 'image', url, prompt };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return errorResponse('Method not allowed', 405);
  }

  const start = Date.now();

  try {

  let body: { title?: unknown; tracks?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return errorResponse('Invalid JSON body', 400);
  }

  if (typeof body.title !== 'string' || body.title.length === 0 || body.title.length > 160) {
    return errorResponse('title must be a non-empty string (max 160 chars)', 400);
  }
  if (!Array.isArray(body.tracks) || body.tracks.length === 0 || body.tracks.length > 40) {
    return errorResponse('tracks must be an array with 1-40 items', 400);
  }

  const title = body.title;
  const tracks = (body.tracks as TrackHint[]).filter(
    (t) => typeof t.title === 'string' && typeof t.artist === 'string',
  );

  const key = `playlist:cover:${hashCover(title, tracks)}`;

  // In-memory cache
  const cached = lruGet<CoverProposal[]>(key);
  if (cached) {
    return jsonResponse<CoverResponse>({ proposals: cached, cached: true });
  }

  const moodHint = tracks.find((t) => t.mood)?.mood ?? title;

  const [proceduralProposals, imageCover] = await Promise.all([
    Promise.resolve(buildProceduralProposals(tracks)),
    generateImageCover(title, moodHint),
  ]);

  const proposals: CoverProposal[] = imageCover
    ? [imageCover, ...proceduralProposals.slice(0, 2)]
    : proceduralProposals;

  // Hard guard
  if (Date.now() - start > BUDGET_TOTAL_MS) {
    return errorResponse('Request budget exceeded', 504);
  }

  lruSet(key, proposals);
  return jsonResponse<CoverResponse>({ proposals, cached: false });

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorResponse(`/api/playlist/cover failed: ${message}`, 500);
  }
}
