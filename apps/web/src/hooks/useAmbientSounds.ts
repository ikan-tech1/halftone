import type { AmbientSoundType } from '@halftone/state';
import { useEffect, useRef } from 'react';
import { AMBIENT_TYPES, useAmbientStore } from '../stores/ambientStore';

// Dev-only structured warning. In prod, swallow silently — these are
// cleanup-path errors that don't affect user-visible behavior and would
// otherwise flood the console (per qa/code-review/REPORT.md M-2).
function devWarn(message: string, err: unknown): void {
  if (import.meta.env?.DEV) {
    // eslint-disable-next-line no-console
    console.warn(message, err);
  }
}

interface Layer {
  source: AudioBufferSourceNode;
  gain: GainNode;
  filters: BiquadFilterNode[];
  lfo: OscillatorNode | null;
  lfoGain: GainNode | null;
}

function generateNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buffer;
}

function generatePinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  // Paul Kellet's refined pink-noise approximation.
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }
  return buffer;
}

function generateBrownNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5; // amplify
    }
  }
  return buffer;
}

interface BufferCache {
  white?: AudioBuffer;
  pink?: AudioBuffer;
  brown?: AudioBuffer;
}

function getBuffer(
  ctx: AudioContext,
  cache: BufferCache,
  kind: 'white' | 'pink' | 'brown',
): AudioBuffer {
  if (kind === 'white') {
    if (!cache.white) cache.white = generateNoiseBuffer(ctx, 4);
    return cache.white;
  }
  if (kind === 'pink') {
    if (!cache.pink) cache.pink = generatePinkNoiseBuffer(ctx, 4);
    return cache.pink;
  }
  if (!cache.brown) cache.brown = generateBrownNoiseBuffer(ctx, 4);
  return cache.brown;
}

/**
 * Build the per-type audio chain. Returns a Layer with source + final gain node
 * so the caller can wire .gain into the master mix and control fade-in/out.
 */
function buildLayer(ctx: AudioContext, cache: BufferCache, type: AmbientSoundType): Layer {
  const source = ctx.createBufferSource();
  source.loop = true;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  const filters: BiquadFilterNode[] = [];
  let lfo: OscillatorNode | null = null;
  let lfoGain: GainNode | null = null;

  switch (type) {
    case 'rain': {
      source.buffer = getBuffer(ctx, cache, 'white');
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1200;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 8000;
      filters.push(hp, lp);
      break;
    }
    case 'ocean': {
      source.buffer = getBuffer(ctx, cache, 'pink');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;
      filters.push(lp);
      // Slow LFO that breathes the gain like waves.
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.5; // amplitude of breath
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      break;
    }
    case 'white': {
      source.buffer = getBuffer(ctx, cache, 'white');
      break;
    }
    case 'pink': {
      source.buffer = getBuffer(ctx, cache, 'pink');
      break;
    }
    case 'brown': {
      source.buffer = getBuffer(ctx, cache, 'brown');
      break;
    }
    case 'wind': {
      source.buffer = getBuffer(ctx, cache, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 500;
      bp.Q.value = 0.7;
      filters.push(bp);
      // LFO sweeps the bandpass center to simulate gusts.
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.12;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 350;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      break;
    }
    case 'fire': {
      source.buffer = getBuffer(ctx, cache, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 120;
      filters.push(lp, hp);
      // Subtle flicker LFO on gain.
      lfo = ctx.createOscillator();
      lfo.frequency.value = 4;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.15;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      break;
    }
    case 'thunder': {
      // Rumbling low brown noise + slow gain LFO (~0.05Hz) that breathes
      // up to a near-clip "rumble" peak. Subtle without being silly.
      source.buffer = getBuffer(ctx, cache, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 200;
      const lp2 = ctx.createBiquadFilter();
      lp2.type = 'lowpass';
      lp2.frequency.value = 400;
      filters.push(lp, lp2);
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.06;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.9;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      break;
    }
    case 'forest': {
      // Pink noise gently filtered to suggest leaves + a slow LFO mood.
      source.buffer = getBuffer(ctx, cache, 'pink');
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 600;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4500;
      filters.push(hp, lp);
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.3;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      break;
    }
    case 'crickets': {
      // Narrow bandpass at ~5kHz on white noise + fast LFO chirp on gain.
      source.buffer = getBuffer(ctx, cache, 'white');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 5000;
      bp.Q.value = 12;
      filters.push(bp);
      lfo = ctx.createOscillator();
      lfo.frequency.value = 8;
      lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.6;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      break;
    }
  }

  // Wire source → filters → gain.
  let last: AudioNode = source;
  filters.forEach((f) => {
    last.connect(f);
    last = f;
  });
  last.connect(gain);
  source.start();
  if (lfo) lfo.start();

  return { source, gain, filters, lfo, lfoGain };
}

function teardownLayer(layer: Layer): void {
  try {
    layer.source.stop();
  } catch (err) {
    devWarn('[useAmbientSounds] Failed to stop source', err);
  }
  try {
    layer.source.disconnect();
  } catch (err) {
    devWarn('[useAmbientSounds] Failed to disconnect source', err);
  }
  layer.filters.forEach((f) => {
    try {
      f.disconnect();
    } catch (err) {
      devWarn('[useAmbientSounds] Failed to disconnect filter', err);
    }
  });
  if (layer.lfo) {
    try {
      layer.lfo.stop();
      layer.lfo.disconnect();
    } catch (err) {
      devWarn('[useAmbientSounds] Failed to stop LFO', err);
    }
  }
  if (layer.lfoGain) {
    try {
      layer.lfoGain.disconnect();
    } catch (err) {
      devWarn('[useAmbientSounds] Failed to disconnect LFO gain', err);
    }
  }
  try {
    layer.gain.disconnect();
  } catch (err) {
    devWarn('[useAmbientSounds] Failed to disconnect gain', err);
  }
}

/**
 * Wires up procedural ambient sound layers. Runs once per app (mount the hook
 * in a single host such as App.tsx or AmbientMixer). The actual mix is driven
 * by the ambient store; the hook just keeps the audio graph in sync.
 */
export function useAmbientSounds(): void {
  const enabled = useAmbientStore((s) => s.enabled);
  const volumes = useAmbientStore((s) => s.volumes);
  const masterVolume = useAmbientStore((s) => s.masterVolume);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const layersRef = useRef<Partial<Record<AmbientSoundType, Layer>>>({});
  const bufferCache = useRef<BufferCache>({});

  useEffect(() => {
    if (!enabled) {
      // Tear down everything when disabled.
      const layers = layersRef.current;
      Object.values(layers).forEach((layer) => {
        if (layer) teardownLayer(layer);
      });
      layersRef.current = {};
      const master = masterRef.current;
      if (master) {
        try {
          master.disconnect();
        } catch (err) {
          devWarn('[useAmbientSounds] Failed to disconnect master gain', err);
        }
        masterRef.current = null;
      }
      const ctx = ctxRef.current;
      if (ctx && ctx.state !== 'closed') {
        void ctx.close();
        ctxRef.current = null;
      }
      return;
    }

    // Lazily create the audio context the first time the user enables ambient.
    type WindowWithWebkit = Window & { webkitAudioContext?: typeof AudioContext };
    const w = window as WindowWithWebkit;
    const AudioCtor = window.AudioContext || w.webkitAudioContext;
    if (!AudioCtor) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtor();
    }
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') void ctx.resume();

    if (!masterRef.current) {
      const master = ctx.createGain();
      master.gain.value = masterVolume;
      master.connect(ctx.destination);
      masterRef.current = master;
    } else {
      masterRef.current.gain.setTargetAtTime(masterVolume, ctx.currentTime, 0.05);
    }

    // Sync each layer's existence + gain to the store.
    AMBIENT_TYPES.forEach((type) => {
      const target = volumes[type] ?? 0;
      const layer = layersRef.current[type];
      if (target <= 0.001) {
        if (layer) {
          // Fade out before teardown.
          try {
            layer.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
          } catch (err) {
            devWarn('[useAmbientSounds] Failed to ramp gain to zero', err);
          }
          window.setTimeout(() => {
            teardownLayer(layer);
            delete layersRef.current[type];
          }, 400);
        }
        return;
      }
      if (!layer) {
        const created = buildLayer(ctx, bufferCache.current, type);
        created.gain.connect(masterRef.current!);
        // Fade in.
        try {
          created.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.2);
        } catch {
          created.gain.gain.value = target;
        }
        layersRef.current[type] = created;
      } else {
        try {
          layer.gain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
        } catch {
          layer.gain.gain.value = target;
        }
      }
    });

    return () => {
      // Effect cleanup runs when enabled toggles or unmount; the disabled branch above handles teardown.
    };
  }, [enabled, volumes, masterVolume]);
}
