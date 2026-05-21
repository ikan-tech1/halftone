/**
 * MusicKitNative — iOS native MusicKit framework bridge.
 *
 * WHY NATIVE, NOT JS SDK:
 * - Apple Music audio quality: AAC 256kbps, Dolby Atmos, Lossless
 * - The MusicKit JS SDK streams via a hidden <audio> element; the native
 *   framework routes directly through AVAudioSession → CoreAudio
 * - Native MusicKit also enables: DRM-protected playback without a web view,
 *   Apple Music library sync, Now Playing metadata to CarPlay, Watch, etc.
 *
 * CREDENTIAL GAP:
 * - Apple Developer Program enrollment required (fm.halftone.app bundle ID)
 * - MusicKit entitlement from App Store Connect
 * - MusicKit developer token (ES256 JWT signed with your private key)
 * - NSAppleMusicUsageDescription in Info.plist (done in app.config.ts)
 *
 * PHASE 1: Authorization + library listing + playback queuing.
 * PHASE 2: Dolby Atmos / Lossless detection, Spatial Audio, high-res artwork.
 *
 * Native module: modules/MusicKitNative/
 * Swift implementation: ios/HalftoneMusicKit.swift
 */
import { NativeModules, Platform } from 'react-native';

interface MusicKitAuthStatus {
  authorized: boolean;
  subscribed: boolean; // has Apple Music subscription
}

interface MusicKitTrack {
  id: string;
  title: string;
  artistName: string;
  albumTitle: string;
  durationMs: number;
  artworkUrl: string;
  isrc?: string;
  composerName?: string;
}

interface HalftoneMusicKitModule {
  // Auth
  authorize(): Promise<MusicKitAuthStatus>;
  getAuthorizationStatus(): Promise<MusicKitAuthStatus>;

  // Library
  getLibraryTracks(limit: number, offset: number): Promise<MusicKitTrack[]>;
  getLibraryAlbums(
    limit: number,
    offset: number,
  ): Promise<{ id: string; title: string; artistName: string }[]>;
  getLibraryPlaylists(limit: number, offset: number): Promise<{ id: string; name: string }[]>;

  // Search
  searchCatalog(query: string, limit: number): Promise<MusicKitTrack[]>;

  // Playback — routes through native AVQueuePlayer, not a web view
  setQueue(trackIds: string[]): Promise<void>;
  play(): Promise<void>;
  pause(): Promise<void>;
  skipToNext(): Promise<void>;
  skipToPrevious(): Promise<void>;
  seekTo(seconds: number): Promise<void>;
  setVolume(volume: number): Promise<void>;

  // Now Playing metadata → lock screen / Control Centre / CarPlay / Watch
  updateNowPlayingInfo(
    title: string,
    artist: string,
    album: string,
    durationSeconds: number,
    artworkUrl: string,
  ): Promise<void>;
  getNowPlayingTrack(): Promise<MusicKitTrack | null>;

  getDeveloperToken(): Promise<string>; // ES256 JWT from keychain
}

const { HalftoneMusicKit } = NativeModules as {
  HalftoneMusicKit?: HalftoneMusicKitModule;
};

class MusicKitNativeImpl {
  private readonly available: boolean;

  constructor() {
    this.available = Platform.OS === 'ios' && !!HalftoneMusicKit;
  }

  get isAvailable(): boolean {
    return this.available;
  }

  async authorize(): Promise<MusicKitAuthStatus> {
    if (!this.available || !HalftoneMusicKit) {
      return { authorized: false, subscribed: false };
    }
    return HalftoneMusicKit.authorize();
  }

  async getAuthorizationStatus(): Promise<MusicKitAuthStatus> {
    if (!this.available || !HalftoneMusicKit) {
      return { authorized: false, subscribed: false };
    }
    return HalftoneMusicKit.getAuthorizationStatus();
  }

  async getLibraryTracks(limit = 100, offset = 0): Promise<MusicKitTrack[]> {
    if (!this.available || !HalftoneMusicKit) return [];
    return HalftoneMusicKit.getLibraryTracks(limit, offset);
  }

  async searchCatalog(query: string, limit = 25): Promise<MusicKitTrack[]> {
    if (!this.available || !HalftoneMusicKit) return [];
    return HalftoneMusicKit.searchCatalog(query, limit);
  }

  async setQueue(trackIds: string[]): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.setQueue(trackIds);
  }

  async play(): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.play();
  }

  async pause(): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.pause();
  }

  async skipToNext(): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.skipToNext();
  }

  async skipToPrevious(): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.skipToPrevious();
  }

  async seekTo(seconds: number): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.seekTo(seconds);
  }

  /**
   * Surface current track to MPNowPlayingInfoCenter so the lock screen,
   * Control Centre, CarPlay, and Watch all show the right metadata.
   *
   * Graceful degrade: no-op when the native module is unavailable
   * (Android, simulator without MusicKit entitlement, or Apple Developer
   * Program not enrolled). Call this after play() succeeds.
   */
  async updateNowPlayingInfo(
    title: string,
    artist: string,
    album: string,
    durationSeconds: number,
    artworkUrl: string,
  ): Promise<void> {
    if (!this.available || !HalftoneMusicKit) return;
    return HalftoneMusicKit.updateNowPlayingInfo(
      title,
      artist,
      album,
      durationSeconds,
      artworkUrl,
    );
  }

  async getNowPlayingTrack(): Promise<MusicKitTrack | null> {
    if (!this.available || !HalftoneMusicKit) return null;
    return HalftoneMusicKit.getNowPlayingTrack();
  }

  /**
   * Returns a human-readable reason why MusicKit is unavailable, or null
   * if it is available. Use this to show the "Apple Music coming soon" UI.
   */
  get unavailableReason(): string | null {
    if (Platform.OS !== 'ios') return 'Apple Music is only available on iOS.';
    if (!HalftoneMusicKit) {
      return (
        'Apple Music requires an Apple Developer Program enrollment ' +
        '(fm.halftone.app bundle ID + MusicKit entitlement). ' +
        'Contact the team to enable it.'
      );
    }
    return null;
  }
}

export const MusicKitNative = new MusicKitNativeImpl();
