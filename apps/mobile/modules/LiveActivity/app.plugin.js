/**
 * Expo config plugin for HalftoneLiveActivity native module.
 * Adds NSSupportsLiveActivities to Info.plist and links the Swift files.
 */
const { withInfoPlist, withXcodeProject } = require('@expo/config-plugins');

/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
function withLiveActivity(config) {
  // Add NSSupportsLiveActivities to Info.plist
  config = withInfoPlist(config, (c) => {
    c.modResults.NSSupportsLiveActivities = true;
    c.modResults.NSSupportsLiveActivitiesFrequentUpdates = false; // Phase 2 only
    return c;
  });

  // PHASE 2: Add Widget Extension target to Xcode project
  // For Phase 1, the Widget Extension must be added manually in Xcode
  // until we have a full config plugin that creates the target.

  return config;
}

module.exports = withLiveActivity;
