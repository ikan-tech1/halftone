/**
 * QueueManager unit tests — gapless transition and queue state.
 *
 * Because QueueManager creates real HTMLAudioElement instances internally,
 * these tests run under jsdom and mock AudioGraph + ProviderAdapter.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { QueueManager } from '../src/QueueManager.ts';
import type { ProviderAdapter, TrackRef, Capabilities, StreamHandle } from '../src/ProviderAdapters/index.ts';
import { AudioGraph } from '../src/AudioGraph.ts';

// ─── Mock AudioGraph ────────────────────────────────────────────────────────

class MockAudioContext {
  state: AudioContextState = 'suspended';
  currentTime = 0;
  audioWorklet = { addModule: vi.fn().mockResolvedValue(undefined) };
  createAnalyser() {
    return {
      fftSize: 2048,
      smoothingTimeConstant: 0.78,
      frequencyBinCount: 1024,
      getByteFrequencyData: vi.fn(),
      getByteTimeDomainData: vi.fn(),
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
  }
  createGain() {
    return {
      gain: { value: 1, setTargetAtTime: vi.fn(), setValueAtTime: vi.fn() },
      connect: vi.fn(),
      disconnect: vi.fn(),
    };
  }
  createMediaElementSource(_el: HTMLMediaElement) {
    return { connect: vi.fn(), disconnect: vi.fn() };
  }
  async resume() { this.state = 'running'; }
  async close() { this.state = 'closed'; }
}

// ─── Mock ProviderAdapter ───────────────────────────────────────────────────

function makeAdapter(overrides: Partial<ProviderAdapter> = {}): ProviderAdapter {
  const caps: Capabilities = {
    canVisualize: true,
    canEq: true,
    canGapless: true,
    canDownload: false,
  };
  const handle: StreamHandle = {
    kind: 'mediaElement',
    url: 'https://archive.org/download/test/track.mp3',
    loudnessLufs: -14,
  };
  return {
    id: 'archive',
    capabilities: () => caps,
    resolveStream: vi.fn().mockResolvedValue(handle),
    ...overrides,
  } as unknown as ProviderAdapter;
}

function makeTrack(id = '1'): TrackRef {
  return {
    id,
    providerId: 'archive',
    title: `Track ${id}`,
    artistName: 'Test Artist',
    bpm: 120,
    loudnessLufs: -14,
  };
}

// ─── Setup ──────────────────────────────────────────────────────────────────

beforeEach(() => {
  // Reset AudioGraph singleton.
  (AudioGraph as unknown as { _instance: null })._instance = null;
  vi.stubGlobal('AudioContext', MockAudioContext);
  vi.stubGlobal('AudioWorkletNode', class {
    port = { onmessage: null, postMessage: vi.fn() };
    connect = vi.fn();
    disconnect = vi.fn();
  });

  // jsdom's HTMLAudioElement.play() is not implemented — stub it.
  vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(window.HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);
  vi.spyOn(window.HTMLMediaElement.prototype, 'load').mockImplementation(() => undefined);
});

afterEach(() => {
  (AudioGraph as unknown as { _instance: null })._instance = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// ─── Tests ──────────────────────────────────────────────────────────────────

describe('QueueManager — queue state', () => {
  it('starts with empty queue and no current track', () => {
    const qm = new QueueManager();
    expect(qm.current).toBeNull();
    expect(qm.queue).toHaveLength(0);
    expect(qm.history).toHaveLength(0);
  });

  it('enqueue() adds a track to the queue', () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());
    const t = makeTrack('1');
    qm.enqueue(t);
    expect(qm.queue).toHaveLength(1);
    expect(qm.queue[0]).toBe(t);
  });

  it('enqueueNext() inserts at front of queue', () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());
    const t1 = makeTrack('1');
    const t2 = makeTrack('2');
    qm.enqueue(t1);
    qm.enqueueNext(t2);
    expect(qm.queue[0]).toBe(t2);
    expect(qm.queue[1]).toBe(t1);
  });

  it('clearQueue() removes all queued tracks', () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());
    qm.enqueue(makeTrack('1'));
    qm.enqueue(makeTrack('2'));
    qm.clearQueue();
    expect(qm.queue).toHaveLength(0);
  });

  it('throws if play() is called without an adapter', async () => {
    const qm = new QueueManager();
    await expect(qm.play(makeTrack('1'))).rejects.toThrow('No provider adapter set');
  });
});

describe('QueueManager — gapless transition', () => {
  it('play() sets current track and pushes previous to history', async () => {
    const qm = new QueueManager();
    const adapter = makeAdapter();
    qm.setAdapter(adapter);

    const t1 = makeTrack('1');
    const t2 = makeTrack('2');

    await qm.play(t1);
    expect(qm.current).toBe(t1);
    expect(qm.history).toHaveLength(0);

    await qm.play(t2);
    expect(qm.current).toBe(t2);
    expect(qm.history).toContain(t1);
  });

  it('play() calls adapter.resolveStream for each track', async () => {
    const qm = new QueueManager();
    const adapter = makeAdapter();
    qm.setAdapter(adapter);

    await qm.play(makeTrack('1'));
    await qm.play(makeTrack('2'));

    expect(adapter.resolveStream).toHaveBeenCalledTimes(2);
  });

  it('onTrackChange is invoked on play()', async () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());
    const onChange = vi.fn();
    qm.onTrackChange = onChange;

    await qm.play(makeTrack('1'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }));
  });

  it('next() advances to next queued track', async () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());

    await qm.play(makeTrack('1'));
    qm.enqueue(makeTrack('2'));
    await qm.next();

    expect(qm.current?.id).toBe('2');
  });

  it('next() calls onPlaybackEnd when queue is empty', async () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());
    const onEnd = vi.fn();
    qm.onPlaybackEnd = onEnd;

    await qm.play(makeTrack('1'));
    await qm.next();

    expect(onEnd).toHaveBeenCalled();
  });

  it('previous() goes back to last history entry', async () => {
    const qm = new QueueManager();
    qm.setAdapter(makeAdapter());

    await qm.play(makeTrack('1'));
    await qm.play(makeTrack('2'));
    await qm.previous();

    expect(qm.current?.id).toBe('1');
  });
});

describe('QueueManager — repeat modes', () => {
  it('repeat=one returns current track from _dequeue', async () => {
    const qm = new QueueManager({ repeat: 'one' });
    qm.setAdapter(makeAdapter());

    await qm.play(makeTrack('1'));
    // With repeat=one, next() should replay current track.
    await qm.next();
    // current should still be track 1 since repeat=one cycles same track.
    // (After next() with repeat=one: _dequeue returns current, _swapActiveEl first)
    expect(qm.current?.id).toBe('1');
  });
});

describe('QueueManager — metadata mode (canVisualize=false)', () => {
  it('does not call resolveStream for non-visualizable tracks', async () => {
    const adapter = makeAdapter({
      capabilities: () => ({
        canVisualize: false,
        canEq: false,
        canGapless: false,
        canDownload: false,
      }),
    });
    const qm = new QueueManager();
    qm.setAdapter(adapter);

    await qm.play(makeTrack('1'));

    // resolveStream should NOT have been called for metadata-mode tracks.
    expect(adapter.resolveStream).not.toHaveBeenCalled();
  });
});
