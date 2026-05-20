/**
 * Expo config plugin for CarPlay registration.
 * The entitlement and Info.plist keys are set in app.config.ts.
 * This plugin is a no-op in Phase 1 — all config is in app.config.ts.
 */
/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
function withCarPlay(config) {
  return config;
}

module.exports = withCarPlay;
