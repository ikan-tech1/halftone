/**
 * Expo config plugin stub for LockScreenArt.
 * Phase 1: No-op. Phase 2: Add iOS 26 Ambient Lock Screen entitlement.
 */
/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
function withLockScreenArt(config) {
  // iOS 26 entitlement TBD when SDK ships
  return config;
}

module.exports = withLockScreenArt;
