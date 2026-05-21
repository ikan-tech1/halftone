/**
 * @halftone/audio — AudioGraph singleton, QueueManager, crossfade, EQ, ReplayGain, provider adapters.
 *
 * Team 3 deliverable per ARCHITECTURE.md §2 and BUILD_PLAN.md Team 3.
 * Eight failure-mode fixes from 03-visualizers.md §5 baked in.
 */

// Core audio graph.
export { AudioGraph } from './AudioGraph.ts';
export type { AudioFeatures } from './AudioGraph.ts';

// Queue management.
export { QueueManager } from './QueueManager.ts';
export type { RepeatMode, ShuffleMode, QueueManagerOptions } from './QueueManager.ts';

// Audio processing.
export { crossfade, cutTo } from './Crossfade.ts';
export type { CrossfadeOptions } from './Crossfade.ts';

export { Eq, EQ_BANDS_HZ, defaultEqGains } from './Eq.ts';
export type { EqBands, EqGains } from './Eq.ts';

export {
  replayGainFactor,
  parseReplayGainTag,
  replayGainDbToLufs,
  applyReplayGain,
} from './ReplayGain.ts';

// Universal source-aware dispatcher (Wave A2).
export { SourceDispatcher } from './SourceDispatcher.ts';
export type {
  DispatchableTrack,
  DispatchAction,
  DispatchResult,
  MediaDriver,
  SourceDispatcherOptions,
  TrackCapabilities,
  TrackSource,
  YouTubeBridge,
} from './SourceDispatcher.ts';

// Typed error classes.
export { MusicKitNotImplementedError } from './errors.ts';

// Provider adapter contracts.
export {
  AppleAdapter,
  SubsonicAdapter,
  ArchiveAdapter,
  CcAdapter,
  LocalAdapter,
  PodcastAdapter,
  AiAdapter,
  SpotifyReadOnlyAdapter,
} from './ProviderAdapters/index.ts';
export type {
  Capabilities,
  ProviderAdapter,
  StreamHandle,
  StreamKind,
  TrackRef,
  ProviderId,
  SpotifyAudioAnalysis,
} from './ProviderAdapters/index.ts';
