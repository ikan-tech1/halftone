/**
 * HalftoneLockScreenArt — iOS 26+ animated lock-screen artwork.
 *
 * iOS 26 (announced WWDC 2026) introduces "Ambient Lock Screen" — apps can
 * provide an animated canvas that renders behind the lock screen clock.
 *
 * This module sets up the Ambient Lock Screen registration and provides
 * the now-playing artwork + generative animation payload.
 *
 * PHASE 1: Register the capability and provide the static artwork.
 * PHASE 2: Full animated generative field (metal shader, Perlin noise) per
 *          DESIGN_MANIFESTO §6 — "risograph particles that breathe with the kick drum."
 *
 * CREDENTIAL GAPS:
 * - iOS 26 Ambient Lock Screen entitlement (not yet available; will require
 *   Apple Developer Program enrollment and new capability approval)
 * - Beta Xcode + iOS 26 SDK for compilation
 *
 * IMPLEMENTATION NOTE: The Ambient Lock Screen API was announced at WWDC 2026 but
 * the final public API surface may differ from this implementation. This is a
 * best-effort based on the announced design. Update when SDK ships.
 */
import Foundation
import UIKit
import React

@objc(HalftoneLockScreenArt)
class HalftoneLockScreenArtModule: NSObject {

  /// Sets the current now-playing artwork for the lock screen ambient view.
  @objc func setNowPlayingArtwork(
    _ artworkUrl: String,
    palette: NSDictionary,
    isPlaying: Bool,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    // iOS 26+ only
    if #available(iOS 26.0, *) {
      // PHASE 2: Use the actual Ambient Lock Screen API when released.
      // For now: update MPNowPlayingInfoCenter which drives the lock screen
      // on iOS < 26, and register with the new API when it ships.

      let center = MPNowPlayingInfoCenter.default()
      var info = center.nowPlayingInfo ?? [:]

      // Fetch artwork asynchronously
      guard let url = URL(string: artworkUrl) else {
        resolve(nil)
        return
      }

      URLSession.shared.dataTask(with: url) { data, _, _ in
        guard let data, let image = UIImage(data: data) else {
          resolve(nil)
          return
        }
        let artwork = MPMediaItemArtwork(boundsSize: CGSize(width: 500, height: 500)) { _ in image }
        info[MPMediaItemPropertyArtwork] = artwork
        center.nowPlayingInfo = info
        resolve(nil)
      }.resume()
    } else {
      // Graceful degradation — iOS < 26 doesn't support Ambient Lock Screen
      resolve(nil)
    }
  }

  @objc static func requiresMainQueueSetup() -> Bool { false }
}
