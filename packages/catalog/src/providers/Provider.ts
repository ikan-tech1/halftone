import type { Capabilities, ProviderId } from '../model/ProviderRef.js';
/**
 * Provider interface — the contract all 8 provider adapters implement.
 *
 * Per ARCHITECTURE.md §2.4. The QueueManager only knows this interface.
 */
import type { Track } from '../model/Track.js';

export interface SearchOpts {
  /** Maximum results to return, defaults to 25. */
  limit?: number;
  /** Offset for pagination. */
  offset?: number;
  /** Filter by type. */
  type?: 'track' | 'album' | 'artist' | 'playlist';
}

/** Shape of the resolved stream handle — see ARCHITECTURE.md §2.4 + §8.1. */
export type StreamHandle =
  | { kind: 'mediaElement'; url: string; crossOriginAnonymous: true }
  | { kind: 'musickit'; instance: unknown }
  | { kind: 'rust'; path: string }
  | { kind: 'simulated'; features: unknown };

export interface Provider {
  /** Provider identifier — matches ProviderId enum. */
  readonly id: ProviderId;
  /**
   * Whether this provider is currently authenticated / available.
   * Called before attempting search or stream resolution.
   */
  isAvailable(): boolean;
  /**
   * Search the provider's catalog.
   * Returns an empty array (never throws) when the provider is unavailable.
   */
  search(query: string, opts?: SearchOpts): Promise<Track[]>;
  /**
   * Resolve a playback handle for the given track.
   * Throws if the provider cannot serve this track or is unavailable.
   * The QueueManager passes the handle to the appropriate playback driver.
   */
  resolveStream(track: Track): Promise<StreamHandle>;
  /**
   * Compute or retrieve capabilities for this (track, provider) pairing.
   */
  capabilities(track: Track): Capabilities;
  /**
   * Optional: called when the QueueManager is about to enqueue a track from this provider.
   * Apple MusicKit uses this to call setQueue() on its player instance.
   */
  enqueueHook?(track: Track): void | Promise<void>;
  /**
   * Optional: called when a track from this provider finishes or is skipped.
   */
  releaseHook?(track: Track): void | Promise<void>;
}
