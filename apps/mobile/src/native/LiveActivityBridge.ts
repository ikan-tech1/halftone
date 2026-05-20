/**
 * LiveActivityBridge — JS bridge to our native Swift Live Activity module.
 *
 * On iPhone 14 Pro+: updates Dynamic Island + Lock Screen Live Activity.
 * On other devices: no-op (graceful degradation).
 *
 * Native module: modules/LiveActivity/
 * Swift implementation: ios/HalftoneActivityAttributes.swift
 *
 * CREDENTIAL GAP: Requires Apple Developer Program membership for:
 * - ActivityKit entitlement (requires App Store Connect configuration)
 * - Push to Live Activity (requires APNS push key)
 *
 * Phase 1: Push updates from client process directly (ActivityKit).
 * Phase 2: Push-to-Live-Activity via APNS for background updates.
 */
import { NativeModules, Platform } from 'react-native';

interface LiveActivityUpdatePayload {
  title: string;
  artist: string;
  artworkUrl?: string;
  isPlaying: boolean;
  positionSeconds?: number;
  durationSeconds?: number;
  artworkPalette?: {
    primary: string;
    secondary: string;
  };
}

interface HalftoneLiveActivityModule {
  startActivity(payload: LiveActivityUpdatePayload): Promise<string>; // returns activityId
  updateActivity(activityId: string, payload: LiveActivityUpdatePayload): Promise<void>;
  endActivity(activityId: string): Promise<void>;
  isSupported(): boolean;
}

// The native module is registered as "HalftoneLiveActivity"
const { HalftoneLiveActivity } = NativeModules as {
  HalftoneLiveActivity?: HalftoneLiveActivityModule;
};

class LiveActivityBridgeImpl {
  private activityId: string | null = null;
  private readonly supported: boolean;

  constructor() {
    // Only available on iOS 16.1+ with ActivityKit
    this.supported = Platform.OS === 'ios' && !!HalftoneLiveActivity?.isSupported?.() === true;
  }

  get isSupported(): boolean {
    return this.supported;
  }

  async start(payload: LiveActivityUpdatePayload): Promise<void> {
    if (!this.supported || !HalftoneLiveActivity) return;
    try {
      this.activityId = await HalftoneLiveActivity.startActivity(payload);
    } catch (err) {
      // ActivityKit not authorized or device doesn't support Live Activities
      console.warn('[LiveActivity] start failed:', err);
    }
  }

  async update(payload: LiveActivityUpdatePayload): Promise<void> {
    if (!this.supported || !HalftoneLiveActivity) return;

    try {
      if (this.activityId) {
        await HalftoneLiveActivity.updateActivity(this.activityId, payload);
      } else {
        // No active activity — start one
        await this.start(payload);
      }
    } catch (err) {
      console.warn('[LiveActivity] update failed:', err);
      this.activityId = null; // reset; will start fresh on next update
    }
  }

  async end(): Promise<void> {
    if (!this.supported || !HalftoneLiveActivity || !this.activityId) return;
    try {
      await HalftoneLiveActivity.endActivity(this.activityId);
      this.activityId = null;
    } catch (err) {
      console.warn('[LiveActivity] end failed:', err);
    }
  }
}

export const LiveActivityBridge = new LiveActivityBridgeImpl();
