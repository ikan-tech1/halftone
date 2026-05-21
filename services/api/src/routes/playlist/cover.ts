/**
 * POST /playlist/cover — AI-3 playlist cover proposals
 *
 * Returns 3 cover options the user can pick from. Each option is either:
 *   a) `{ kind: 'image', url, prompt }` — generated via OpenRouter image gen
 *      (flux-1-schnell or sdxl), when OPENROUTER_IMAGE_MODEL is configured
 *   b) `{ kind: 'procedural', palette, halftone }` — a deterministic
 *      composition the client renders client-side from track artwork
 *      Vibrant palettes + halftone dots. No network round-trip needed.
 *
 * Procedural covers are ALWAYS included as fallback options so the picker
 * never goes blank if image gen is unavailable.
 *
 * Cached per content hash of the track list in KV (24h).
 */

import { zValidator } from '@hono/zod-validator';
import { Hono } from 'hono';
import { z } from 'zod';
import { type AIEnv, callClaude } from '../../handlers/ai/router';

type CoverEnv = AIEnv & {
  KV: KVNamespace;
  /**
   * Optional: when set, /playlist/cover will request an image from OpenRouter
   * image-generation models (e.g. 'black-forest-labs/flux-1-schnell').
   * When absent, only procedural covers are returned (still 3 options).
   */
  OPENROUTER_IMAGE_MODEL?: string;
};

type AppEnv = { Bindings: CoverEnv };

export const playlistCoverRouter = new Hono<AppEnv>();

const trackHintSchema = z.object({
  title: z.string().min(1).max(160),
  artist: z.string().min(1).max(160),
  artworkUrl: z.string().url().optional(),
  vibrant: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  mood: z.string().optional(),
});

const coverBodySchema = z.object({
  title: z.string().min(1).max(160),
  tracks: z.array(trackHintSchema).min(1).max(40),
});

// Halftone risograph-friendly palettes from the brand system —
// the procedural fallback picks one of these by mood-hash.
const PALETTES: ReadonlyArray<readonly [string, string, string]> = [
  ['#E2A93B', '#1E3FFF', '#0B0A07'], // ochre / cobalt / ink — late-night
  ['#FF4D2E', '#3B0F4A', '#F4EFE6'], // hot-coral / aubergine / paper
  ['#5B1A1A', '#C8FF00', '#0B0A07'], // burgundy / acid-green / ink
  ['#FF5B5B', '#1E3FFF', '#F4EFE6'], // coral / cobalt / paper
  ['#3B0F4A', '#E2A93B', '#F4EFE6'], // aubergine / ochre / paper
] as const;

interface ImageCover {
  kind: 'image';
  url: string;
  prompt: string;
}

interface ProceduralCover {
  kind: 'procedural';
  /** Three hex colours to compose with */
  palette: readonly [string, string, string];
  /** Dot pattern density */
  halftone: 'tight' | 'medium' | 'loose';
  /** Geometry the client renders */
  composition: 'stack' | 'crescent' | 'split' | 'orb';
}

export type CoverProposal = ImageCover | ProceduralCover;

interface CoverResponse {
  proposals: CoverProposal[];
  cached: boolean;
}

function hashCover(title: string, tracks: z.infer<typeof coverBodySchema>['tracks']): string {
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

function buildImagePrompt(title: string, moodHint: string): string {
  return `Cover for a playlist called "${title}". Mood: ${moodHint}. Return the image-gen prompt now.`;
}

function buildProceduralProposals(
  tracks: z.infer<typeof coverBodySchema>['tracks'],
): ProceduralCover[] {
  // Hash mood-ish input to deterministically pick variants
  const moodSeed = tracks.map((t) => t.mood ?? '').join('|').length;

  // Collect any user-provided vibrant colors; otherwise use brand palettes
  const userColors = tracks.map((t) => t.vibrant).filter((v): v is string => !!v);

  const variants: ProceduralCover[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = (moodSeed + i) % PALETTES.length;
    const palette = PALETTES[idx] as readonly [string, string, string];
    // If the user has at least 2 album-art colors, splice the first one in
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

async function generateImageCover(
  env: CoverEnv,
  title: string,
  moodHint: string,
): Promise<ImageCover | null> {
  if (!env.OPENROUTER_IMAGE_MODEL || !env.OPENROUTER_API_KEY) return null;

  // 1. Ask the planning tier to compose the image prompt
  let prompt: string;
  try {
    const { text } = await callClaude(env, {
      tier: 'reactive',
      feature: 'playlist_cover_prompt',
      systemPrompt: COVER_PROMPT_SYSTEM,
      messages: [{ role: 'user', content: buildImagePrompt(title, moodHint) }],
      maxTokens: 120,
      cacheStrategy: 'system',
    });
    prompt = text.trim().replace(/^["']|["']$/g, '');
    if (!prompt) return null;
  } catch {
    return null;
  }

  // 2. Call OpenRouter image-gen endpoint
  try {
    const baseUrl = env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1';
    const resp = await fetch(`${baseUrl}/images/generations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://halftone.fm',
        'X-Title': 'Halftone',
      },
      body: JSON.stringify({
        model: env.OPENROUTER_IMAGE_MODEL,
        prompt,
        size: '1024x1024',
        n: 1,
      }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { data?: Array<{ url?: string }> };
    const url = data.data?.[0]?.url;
    if (!url) return null;
    return { kind: 'image', url, prompt };
  } catch {
    return null;
  }
}

playlistCoverRouter.post('/', zValidator('json', coverBodySchema), async (c) => {
  const body = c.req.valid('json');
  const env = c.env;
  const key = `playlist:cover:${hashCover(body.title, body.tracks)}`;

  try {
    const cached = await env.KV.get<CoverResponse['proposals']>(key, 'json');
    if (cached) {
      return c.json<CoverResponse>({ proposals: cached, cached: true });
    }
  } catch {
    // ignore
  }

  const moodHint = body.tracks.find((t) => t.mood)?.mood ?? body.title;

  // Always include procedural fallbacks; try to add one generated image on top
  const proceduralProposals = buildProceduralProposals(body.tracks);
  const imageCover = await generateImageCover(env, body.title, moodHint);

  // Image cover takes the lead slot if available — otherwise 3 procedurals
  const proposals: CoverProposal[] = imageCover
    ? [imageCover, ...proceduralProposals.slice(0, 2)]
    : proceduralProposals;

  try {
    await env.KV.put(key, JSON.stringify(proposals), { expirationTtl: 86400 });
  } catch {
    // ignore
  }

  return c.json<CoverResponse>({ proposals, cached: false });
});

export default playlistCoverRouter;
