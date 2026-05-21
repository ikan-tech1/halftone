/**
 * Ingest pipeline dispatch shim
 *
 * Cloudflare Worker calls Modal pipeline endpoints via REST.
 * Each pipeline is a separate Modal app with an HTTP endpoint.
 *
 * ARCHITECTURE.md §7.3: Modal REST API for job dispatch.
 * Results write back to Postgres + R2 via each pipeline's internal logic.
 */

export interface IngestJob {
  trackId: string;
  audioUrl: string;
  lang?: string;
  vocalStemUrl?: string;
  r2Bucket?: string;
  r2Endpoint?: string;
}

export interface IngestResult {
  status: 'ok' | 'error';
  trackId: string;
  error?: string;
  [key: string]: unknown;
}

export interface IngestEnv {
  MODAL_API_URL?: string;
  MODAL_API_TOKEN?: string;
}

async function callModalPipeline(
  env: IngestEnv,
  appName: string,
  functionName: string,
  payload: unknown,
): Promise<unknown> {
  const baseUrl = env.MODAL_API_URL ?? 'https://api.modal.com';
  const token = env.MODAL_API_TOKEN;

  if (!token) {
    throw new Error('MODAL_API_TOKEN not configured');
  }

  const response = await fetch(`${baseUrl}/v1/apps/${appName}/functions/${functionName}/invoke`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ args: [payload] }),
  });

  if (!response.ok) {
    throw new Error(`Modal API error: ${response.status} ${await response.text()}`);
  }

  return response.json();
}

// ---------------------------------------------------------------------------
// Per-pipeline dispatch functions
// ---------------------------------------------------------------------------

export async function dispatchEssentia(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-essentia', 'extract_audio_features', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
  });
  return result as IngestResult;
}

export async function dispatchMert(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-mert', 'compute_mert_embedding', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
  });
  return result as IngestResult;
}

export async function dispatchClap(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-clap', 'compute_audio_embedding', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
  });
  return result as IngestResult;
}

export async function dispatchWhisper(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-whisper', 'transcribe_track', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
    lang: job.lang ?? 'en',
    use_vocal_stem: !!job.vocalStemUrl,
    vocal_stem_url: job.vocalStemUrl ?? null,
  });
  return result as IngestResult;
}

export async function dispatchDemucs(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-demucs', 'separate_stems', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
    r2_bucket: job.r2Bucket ?? 'halftone-stems',
    r2_endpoint: job.r2Endpoint ?? '',
  });
  return result as IngestResult;
}

export async function dispatchFingerprint(env: IngestEnv, job: IngestJob): Promise<IngestResult> {
  const result = await callModalPipeline(env, 'halftone-fingerprint', 'compute_fingerprint', {
    track_id: job.trackId,
    audio_url: job.audioUrl,
  });
  return result as IngestResult;
}

// ---------------------------------------------------------------------------
// Full ingest pipeline for a single track (all 6 pipelines)
// ---------------------------------------------------------------------------

export async function ingestTrack(
  env: IngestEnv,
  job: IngestJob,
): Promise<Record<string, IngestResult>> {
  // All 6 pipelines run in parallel (except Demucs is optional / async)
  const [essentia, mert, clap, whisper, fingerprint] = await Promise.all([
    dispatchEssentia(env, job).catch((e) => ({
      status: 'error' as const,
      trackId: job.trackId,
      error: String(e),
    })),
    dispatchMert(env, job).catch((e) => ({
      status: 'error' as const,
      trackId: job.trackId,
      error: String(e),
    })),
    dispatchClap(env, job).catch((e) => ({
      status: 'error' as const,
      trackId: job.trackId,
      error: String(e),
    })),
    dispatchWhisper(env, job).catch((e) => ({
      status: 'error' as const,
      trackId: job.trackId,
      error: String(e),
    })),
    dispatchFingerprint(env, job).catch((e) => ({
      status: 'error' as const,
      trackId: job.trackId,
      error: String(e),
    })),
  ]);

  // Demucs is kicked off separately (async, not blocking ingest)
  // Premium content only; fired separately by the ingest coordinator
  const demucs: IngestResult = {
    status: 'ok',
    trackId: job.trackId,
    note: 'Demucs runs async for top-10% catalog',
  };

  return { essentia, mert, clap, whisper, fingerprint, demucs };
}
