/**
 * Crossfade unit tests.
 *
 * Tests:
 * - crossfade() schedules the correct gain ramps (equal-power)
 * - cutTo() sets gains immediately
 * - Promise resolves after durationMs
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { crossfade, cutTo } from '../src/Crossfade.ts';

// Minimal mock GainNode.
function makeGainNode(): GainNode {
  return {
    gain: {
      value: 0,
      setValueAtTime: vi.fn(),
      setTargetAtTime: vi.fn(),
    },
    connect: vi.fn(),
    disconnect: vi.fn(),
  } as unknown as GainNode;
}

// Minimal mock AudioContext.
function makeCtx(currentTime = 0): AudioContext {
  return {
    currentTime,
    createGain: () => makeGainNode(),
  } as unknown as AudioContext;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('crossfade()', () => {
  it('schedules values for gainOut from 1 (cos) to 0 and gainIn from 0 (sin) to 1', async () => {
    vi.useFakeTimers();

    const ctx = makeCtx(0);
    const gainOut = makeGainNode();
    const gainIn = makeGainNode();

    const promise = crossfade({ durationMs: 100, ctx, gainOut, gainIn });
    vi.advanceTimersByTime(200);

    const setValOut = gainOut.gain.setValueAtTime as ReturnType<typeof vi.fn>;
    const setValIn = gainIn.gain.setValueAtTime as ReturnType<typeof vi.fn>;

    // At t=0 (phase=0): cos(0)=1 for out, sin(0)=0 for in.
    const firstOutCall = setValOut.mock.calls[0];
    const firstInCall = setValIn.mock.calls[0];
    expect(firstOutCall?.[0]).toBeCloseTo(1, 4); // cos(0) = 1
    expect(firstInCall?.[0]).toBeCloseTo(0, 4);  // sin(0) = 0

    // Final scheduled values must be exact 0 and 1.
    const lastOutCall = setValOut.mock.calls[setValOut.mock.calls.length - 1];
    const lastInCall = setValIn.mock.calls[setValIn.mock.calls.length - 1];
    expect(lastOutCall?.[0]).toBe(0);
    expect(lastInCall?.[0]).toBe(1);

    await promise;
  });

  it('resolves after the specified durationMs', async () => {
    vi.useFakeTimers();

    const ctx = makeCtx(0);
    const gainOut = makeGainNode();
    const gainIn = makeGainNode();

    let resolved = false;
    crossfade({ durationMs: 500, ctx, gainOut, gainIn }).then(() => {
      resolved = true;
    });

    expect(resolved).toBe(false);
    vi.advanceTimersByTime(400);
    await Promise.resolve(); // flush microtasks
    expect(resolved).toBe(false);

    vi.advanceTimersByTime(200); // total 600ms (> 500 + 20ms slop)
    await Promise.resolve();
    expect(resolved).toBe(true);
  });

  it('uses at least 2 scheduling steps for very short fades', () => {
    const ctx = makeCtx(0);
    const gainOut = makeGainNode();
    const gainIn = makeGainNode();

    // 1ms duration → Math.floor(1e-3 * 60) = 0 steps, but Math.max(2, ...) ensures >= 2.
    crossfade({ durationMs: 1, ctx, gainOut, gainIn });

    const setValOut = gainOut.gain.setValueAtTime as ReturnType<typeof vi.fn>;
    // steps=2 means 3 calls (i=0,1,2) + 1 final exact = at least 4
    expect(setValOut.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});

describe('cutTo()', () => {
  it('sets gainOut to 0 and gainIn to 1 immediately', () => {
    const ctx = makeCtx(10);
    const gainOut = makeGainNode();
    const gainIn = makeGainNode();

    cutTo(gainOut, gainIn, ctx);

    const setValOut = gainOut.gain.setValueAtTime as ReturnType<typeof vi.fn>;
    const setValIn = gainIn.gain.setValueAtTime as ReturnType<typeof vi.fn>;

    expect(setValOut).toHaveBeenCalledWith(0, 10);
    expect(setValIn).toHaveBeenCalledWith(1, 10);
  });
});
