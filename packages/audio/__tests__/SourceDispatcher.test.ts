/**
 * SourceDispatcher unit tests — universal source dispatch + capability gating.
 *
 * Verifies the Wave A2 contract:
 *  - playerStore.playTrack(track) dispatches by track.source
 *  - YouTube tracks route to the YT bridge
 *  - archive/jamendo/local/apple/subsonic tracks route to the media driver
 *  - 'ia' legacy alias resolves to 'archive'
 *  - Capability defaults are correct per source
 *  - Cross-engine transitions stop the previous engine
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  type DispatchableTrack,
  type MediaDriver,
  SourceDispatcher,
  type YouTubeBridge,
} from '../src/SourceDispatcher.ts';

// ─── Mocks ──────────────────────────────────────────────────────────────────

function makeYTBridge(): YouTubeBridge {
  return {
    playVideo: vi.fn(),
    pauseVideo: vi.fn(),
    stopVideo: vi.fn(),
    seekTo: vi.fn(),
    getCurrentTime: vi.fn().mockReturnValue(0),
    getDuration: vi.fn().mockReturnValue(180),
    setVolume: vi.fn(),
  };
}

function makeMediaDriver(): MediaDriver {
  return {
    play: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    stop: vi.fn(),
    seek: vi.fn(),
    getCurrentTime: vi.fn().mockReturnValue(0),
    getDuration: vi.fn().mockReturnValue(0),
    setVolume: vi.fn(),
    getMediaElement: vi.fn().mockReturnValue(null),
  };
}

// ─── Setup (avoid real AudioGraph) ───────────────────────────────────────────

let bridge: YouTubeBridge;
let driver: MediaDriver;
let dispatcher: SourceDispatcher;

beforeEach(() => {
  bridge = makeYTBridge();
  driver = makeMediaDriver();
  dispatcher = new SourceDispatcher({
    getYouTubeBridge: () => bridge,
    mediaDriver: driver,
    // Pass undefined graph — the safeGetAudioGraph fallback will return null in
    // jsdom env (AudioContext unavailable), which is fine for these unit tests.
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

// ─── resolveSource ──────────────────────────────────────────────────────────

describe('SourceDispatcher.resolveSource', () => {
  it('returns explicit source when set', () => {
    expect(SourceDispatcher.resolveSource({ id: 't', source: 'youtube' })).toBe('youtube');
    expect(SourceDispatcher.resolveSource({ id: 't', source: 'jamendo' })).toBe('jamendo');
  });

  it("normalises legacy 'ia' alias to 'archive'", () => {
    expect(SourceDispatcher.resolveSource({ id: 't', source: 'ia' })).toBe('archive');
  });

  it("defaults to 'archive' when source is omitted", () => {
    expect(SourceDispatcher.resolveSource({ id: 't' })).toBe('archive');
  });
});

// ─── getCapabilities ─────────────────────────────────────────────────────────

describe('SourceDispatcher.getCapabilities', () => {
  it('YouTube cannot visualize but can scrobble (DRM sandbox)', () => {
    const caps = SourceDispatcher.getCapabilities({ id: 't', source: 'youtube' });
    expect(caps.canVisualize).toBe(false);
    expect(caps.canScrobble).toBe(true);
  });

  it('Internet Archive can visualize and scrobble', () => {
    const caps = SourceDispatcher.getCapabilities({ id: 't', source: 'archive' });
    expect(caps.canVisualize).toBe(true);
    expect(caps.canScrobble).toBe(true);
  });

  it('Local uploads have full FFT capability', () => {
    const caps = SourceDispatcher.getCapabilities({ id: 't', source: 'local' });
    expect(caps.canVisualize).toBe(true);
    expect(caps.canScrobble).toBe(true);
  });

  it('Apple MusicKit cannot visualize (DRM)', () => {
    const caps = SourceDispatcher.getCapabilities({ id: 't', source: 'apple' });
    expect(caps.canVisualize).toBe(false);
  });

  it('respects per-track capability overrides', () => {
    const caps = SourceDispatcher.getCapabilities({
      id: 't',
      source: 'archive',
      capabilities: { canVisualize: false, canScrobble: false },
    });
    expect(caps.canVisualize).toBe(false);
    expect(caps.canScrobble).toBe(false);
  });
});

// ─── play: YouTube path ──────────────────────────────────────────────────────

describe('SourceDispatcher.play — YouTube', () => {
  it('routes to YT bridge for source=youtube', async () => {
    const track: DispatchableTrack = {
      id: 'yt-dQw4w9WgXcQ',
      source: 'youtube',
      youtubeVideoId: 'dQw4w9WgXcQ',
    };
    const result = await dispatcher.play(track, 0.75);
    expect(bridge.playVideo).toHaveBeenCalledWith('dQw4w9WgXcQ');
    expect(bridge.setVolume).toHaveBeenCalledWith(0.75);
    expect(driver.play).not.toHaveBeenCalled();
    expect(result.engine).toBe('youtube');
    expect(result.capabilities.canVisualize).toBe(false);
  });

  it("strips 'yt-' prefix from id when youtubeVideoId is missing", async () => {
    const track: DispatchableTrack = { id: 'yt-dQw4w9WgXcQ', source: 'youtube' };
    await dispatcher.play(track, 1);
    expect(bridge.playVideo).toHaveBeenCalledWith('dQw4w9WgXcQ');
  });

  it('throws if no YT bridge is mounted', async () => {
    const noBridgeDispatcher = new SourceDispatcher({
      getYouTubeBridge: () => null,
      mediaDriver: driver,
    });
    await expect(
      noBridgeDispatcher.play({ id: 'yt-x', source: 'youtube' }, 1),
    ).rejects.toThrow(/YouTube player not ready/);
  });

  it('throws when track has no usable videoId (empty id, no override)', async () => {
    // id '' is the only realistic way to end up without a fallback videoId —
    // since stripping the 'yt-' prefix yields '' which is falsy.
    await expect(dispatcher.play({ id: 'yt-', source: 'youtube' }, 1)).rejects.toThrow(
      /missing youtubeVideoId/,
    );
  });

  it("falls back to the bare id (sans 'yt-' prefix) as videoId when override missing", async () => {
    await dispatcher.play({ id: 'someBareVideoId', source: 'youtube' }, 1);
    expect(bridge.playVideo).toHaveBeenCalledWith('someBareVideoId');
  });
});

// ─── play: media driver path ─────────────────────────────────────────────────

describe('SourceDispatcher.play — media sources', () => {
  it('routes archive tracks to the media driver', async () => {
    const track: DispatchableTrack = {
      id: 'arch-1',
      source: 'archive',
      streamUrl: 'https://archive.org/download/foo.mp3',
    };
    const result = await dispatcher.play(track, 0.5);
    expect(driver.play).toHaveBeenCalledWith('https://archive.org/download/foo.mp3', {
      volumeFraction: 0.5,
    });
    expect(bridge.playVideo).not.toHaveBeenCalled();
    expect(result.engine).toBe('media');
    expect(result.capabilities.canVisualize).toBe(true);
  });

  it('routes jamendo tracks to the media driver', async () => {
    await dispatcher.play(
      { id: 'j-1', source: 'jamendo', streamUrl: 'https://api.jamendo.com/x.mp3' },
      1,
    );
    expect(driver.play).toHaveBeenCalledWith('https://api.jamendo.com/x.mp3', expect.anything());
  });

  it('routes local uploads (blob URLs) to the media driver', async () => {
    await dispatcher.play(
      { id: 'local-1', source: 'local', streamUrl: 'blob:http://localhost/abc' },
      1,
    );
    expect(driver.play).toHaveBeenCalledWith('blob:http://localhost/abc', expect.anything());
  });

  it("treats legacy 'ia' source as archive", async () => {
    await dispatcher.play(
      { id: 'ia-1', source: 'ia', streamUrl: 'https://archive.org/x.mp3' },
      1,
    );
    expect(driver.play).toHaveBeenCalled();
    expect(bridge.playVideo).not.toHaveBeenCalled();
  });

  it('throws when streamUrl is missing for a media source', async () => {
    await expect(dispatcher.play({ id: 'x', source: 'archive' }, 1)).rejects.toThrow(
      /has no streamUrl/,
    );
  });
});

// ─── Cross-engine transitions ────────────────────────────────────────────────

describe('SourceDispatcher cross-engine transitions', () => {
  it('stops YT engine when switching to media source', async () => {
    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    expect(bridge.playVideo).toHaveBeenCalled();
    vi.clearAllMocks();

    await dispatcher.play(
      { id: 'arch-1', source: 'archive', streamUrl: 'https://x.mp3' },
      1,
    );
    expect(bridge.stopVideo).toHaveBeenCalled();
    expect(driver.play).toHaveBeenCalled();
  });

  it('stops media engine when switching to YT source', async () => {
    await dispatcher.play(
      { id: 'arch-1', source: 'archive', streamUrl: 'https://x.mp3' },
      1,
    );
    vi.clearAllMocks();

    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    expect(driver.stop).toHaveBeenCalled();
    expect(bridge.playVideo).toHaveBeenCalled();
  });

  it('cycles YouTube → archive → local → YouTube without crashing', async () => {
    await dispatcher.play(
      { id: 'yt-a', source: 'youtube', youtubeVideoId: 'a' },
      1,
    );
    await dispatcher.play(
      { id: 'arch-b', source: 'archive', streamUrl: 'https://b.mp3' },
      1,
    );
    await dispatcher.play(
      { id: 'local-c', source: 'local', streamUrl: 'blob:http://c' },
      1,
    );
    await dispatcher.play(
      { id: 'yt-d', source: 'youtube', youtubeVideoId: 'd' },
      1,
    );
    // Final state: dispatcher.current points at yt-d
    expect(dispatcher.current?.id).toBe('yt-d');
    expect(dispatcher.currentEngine).toBe('youtube');
  });
});

// ─── Transport controls dispatch by engine ───────────────────────────────────

describe('SourceDispatcher transport controls', () => {
  it('pause() forwards to YT bridge for YT track', async () => {
    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    dispatcher.pause();
    expect(bridge.pauseVideo).toHaveBeenCalled();
    expect(driver.pause).not.toHaveBeenCalled();
  });

  it('pause() forwards to media driver for archive track', async () => {
    await dispatcher.play(
      { id: 'arch-1', source: 'archive', streamUrl: 'https://x.mp3' },
      1,
    );
    dispatcher.pause();
    expect(driver.pause).toHaveBeenCalled();
    expect(bridge.pauseVideo).not.toHaveBeenCalled();
  });

  it('seekTo() forwards to YT bridge in seconds for YT track', async () => {
    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    dispatcher.seekTo(30_000); // 30 seconds in ms
    expect(bridge.seekTo).toHaveBeenCalledWith(30);
  });

  it('seekTo() forwards to media driver in seconds for archive track', async () => {
    await dispatcher.play(
      { id: 'arch-1', source: 'archive', streamUrl: 'https://x.mp3' },
      1,
    );
    dispatcher.seekTo(45_500);
    expect(driver.seek).toHaveBeenCalledWith(45.5);
  });

  it('setVolume() propagates to BOTH engines so muting works cross-source', () => {
    dispatcher.setVolume(0.42);
    expect(driver.setVolume).toHaveBeenCalledWith(0.42);
    expect(bridge.setVolume).toHaveBeenCalledWith(0.42);
  });

  it('setVolume() clamps to [0, 1]', () => {
    dispatcher.setVolume(2);
    expect(driver.setVolume).toHaveBeenCalledWith(1);
    dispatcher.setVolume(-0.5);
    expect(driver.setVolume).toHaveBeenCalledWith(0);
  });

  it('stop() resets current and stops both engines', async () => {
    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    dispatcher.stop();
    expect(dispatcher.current).toBeNull();
    expect(bridge.stopVideo).toHaveBeenCalled();
    expect(driver.stop).toHaveBeenCalled();
  });

  it('getCurrentPositionMs() returns YT position * 1000', async () => {
    (bridge.getCurrentTime as ReturnType<typeof vi.fn>).mockReturnValue(12.345);
    await dispatcher.play(
      { id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' },
      1,
    );
    expect(dispatcher.getCurrentPositionMs()).toBe(12345);
  });

  it('getCurrentPositionMs() returns media driver position * 1000', async () => {
    (driver.getCurrentTime as ReturnType<typeof vi.fn>).mockReturnValue(7.5);
    await dispatcher.play(
      { id: 'arch-1', source: 'archive', streamUrl: 'https://x.mp3' },
      1,
    );
    expect(dispatcher.getCurrentPositionMs()).toBe(7500);
  });
});

// ─── Scrobble gating ─────────────────────────────────────────────────────────

describe('SourceDispatcher scrobble gating', () => {
  it('fires scrobble for tracks with canScrobble=true', async () => {
    const onScrobble = vi.fn();
    const d = new SourceDispatcher({
      getYouTubeBridge: () => bridge,
      mediaDriver: driver,
      onScrobble,
    });
    await d.play({ id: 'yt-1', source: 'youtube', youtubeVideoId: 'yt1' }, 1);
    const fired = d.scrobble();
    expect(fired).toBe(true);
    expect(onScrobble).toHaveBeenCalledWith('yt-1');
  });

  it('suppresses scrobble for tracks with canScrobble=false override', async () => {
    const onScrobble = vi.fn();
    const d = new SourceDispatcher({
      getYouTubeBridge: () => bridge,
      mediaDriver: driver,
      onScrobble,
    });
    await d.play(
      {
        id: 'podcast-1',
        source: 'archive',
        streamUrl: 'https://x.mp3',
        capabilities: { canScrobble: false },
      },
      1,
    );
    const fired = d.scrobble();
    expect(fired).toBe(false);
    expect(onScrobble).not.toHaveBeenCalled();
  });
});
