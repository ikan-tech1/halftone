/**
 * Expo config plugin for HalftoneMusicKit.
 * Adds MusicKit entitlement and NSAppleMusicUsageDescription.
 * (NSAppleMusicUsageDescription is already in app.config.ts infoPlist.)
 */
const { withEntitlementsPlist } = require('@expo/config-plugins');

/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
function withMusicKitNative(config) {
  return withEntitlementsPlist(config, (c) => {
    // com.apple.developer.musickit entitlement
    // Must be approved via App Store Connect → Certificates → Capabilities → MusicKit
    c.modResults['com.apple.developer.musickit'] = true;
    return c;
  });
}

module.exports = withMusicKitNative;
