/**
 * HalftoneLiveActivity — iOS Live Activity + Dynamic Island native module.
 *
 * Requires:
 * - iOS 16.1+ (ActivityKit)
 * - Dynamic Island: iPhone 14 Pro+ (A16 chip and later)
 * - Entitlement: "com.apple.developer.activitykit" (requested via App Store Connect)
 * - NSSupportsLiveActivities: true in Info.plist
 *
 * ARCHITECTURE:
 * This module bridges ActivityKit to React Native. The JS bridge is
 * LiveActivityBridge.ts. The Activity widget itself lives in a separate
 * Widget Extension target: "HalftoneActivityWidget".
 *
 * PHASE 1 implementation: start/update/end a Live Activity with now-playing data.
 * PHASE 2: Push-to-Live-Activity via APNS so background updates work.
 *
 * CREDENTIAL GAP: The Widget Extension must be added to your Xcode project and
 * signed with the same Apple Developer team as the main app.
 */
import ActivityKit
import Foundation
import React

// MARK: - Activity Attributes (shared with Widget Extension target)

/// Shared struct must be compiled into BOTH the main app AND the Widget Extension.
/// In practice: put this in a shared framework or duplicate the struct.
@available(iOS 16.2, *)
struct HalftoneActivityAttributes: ActivityAttributes {
  /// Static content set at Activity start — doesn't change during the Activity's lifetime.
  struct ContentState: Codable, Hashable {
    var title: String
    var artist: String
    var artworkUrl: String?
    var isPlaying: Bool
    var positionSeconds: Double
    var durationSeconds: Double
    // Vibrant palette for Dynamic Island compact/minimal views
    var primaryColorHex: String
    var secondaryColorHex: String
  }

  // No static (non-ContentState) properties for Phase 1
}

// MARK: - React Native Module

@objc(HalftoneLiveActivity)
@available(iOS 16.2, *)
class HalftoneLiveActivityModule: NSObject {
  private var currentActivity: Activity<HalftoneActivityAttributes>?

  @objc func isSupported() -> Bool {
    if #available(iOS 16.2, *) {
      return ActivityAuthorizationInfo().areActivitiesEnabled
    }
    return false
  }

  @objc func startActivity(
    _ payload: NSDictionary,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    guard #available(iOS 16.2, *) else {
      reject("E_UNSUPPORTED", "Live Activities require iOS 16.2+", nil)
      return
    }

    guard ActivityAuthorizationInfo().areActivitiesEnabled else {
      reject("E_DISABLED", "Live Activities are disabled by the user", nil)
      return
    }

    let contentState = buildContentState(from: payload)
    let content = ActivityContent(state: contentState, staleDate: nil)

    do {
      let activity = try Activity.request(
        attributes: HalftoneActivityAttributes(),
        content: content,
        pushType: nil // Phase 2: .token for push-to-Live-Activity
      )
      currentActivity = activity
      resolve(activity.id)
    } catch {
      reject("E_START_FAILED", error.localizedDescription, error)
    }
  }

  @objc func updateActivity(
    _ activityId: String,
    payload: NSDictionary,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    guard let activity = currentActivity, activity.id == activityId else {
      reject("E_NOT_FOUND", "Activity \(activityId) not found", nil)
      return
    }

    let contentState = buildContentState(from: payload)
    let content = ActivityContent(state: contentState, staleDate: nil)

    Task {
      await activity.update(content)
      resolve(nil)
    }
  }

  @objc func endActivity(
    _ activityId: String,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    guard let activity = currentActivity, activity.id == activityId else {
      resolve(nil) // Idempotent
      return
    }

    Task {
      await activity.end(nil, dismissalPolicy: .immediate)
      currentActivity = nil
      resolve(nil)
    }
  }

  // MARK: - Private

  private func buildContentState(from payload: NSDictionary) -> HalftoneActivityAttributes.ContentState {
    return HalftoneActivityAttributes.ContentState(
      title: payload["title"] as? String ?? "",
      artist: payload["artist"] as? String ?? "",
      artworkUrl: payload["artworkUrl"] as? String,
      isPlaying: payload["isPlaying"] as? Bool ?? false,
      positionSeconds: payload["positionSeconds"] as? Double ?? 0,
      durationSeconds: payload["durationSeconds"] as? Double ?? 0,
      primaryColorHex: (payload["artworkPalette"] as? NSDictionary)?["primary"] as? String ?? "#FF4D2E",
      secondaryColorHex: (payload["artworkPalette"] as? NSDictionary)?["secondary"] as? String ?? "#F4EFE6"
    )
  }
}

// MARK: - Bridge Registration

@objc(HalftoneLiveActivityBridge)
class HalftoneLiveActivityBridge: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool { false }

  @objc func constantsToExport() -> [AnyHashable: Any] {
    if #available(iOS 16.2, *) {
      return [
        "isAvailable": ActivityAuthorizationInfo().areActivitiesEnabled
      ]
    }
    return ["isAvailable": false]
  }
}
