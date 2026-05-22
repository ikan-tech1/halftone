import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Halftone',
  slug: 'halftone',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  scheme: 'halftone',
  newArchEnabled: true,

  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#F4EFE6',
  },

  ios: {
    bundleIdentifier: 'fm.halftone.app',
    buildNumber: '1',
    supportsTablet: true,
    requireFullScreen: false,
    infoPlist: {
      // Background audio
      UIBackgroundModes: ['audio', 'fetch', 'remote-notification'],
      // MusicKit / Apple Music entitlements
      NSAppleMusicUsageDescription:
        'Halftone plays your Apple Music library. We never see or store your credentials.',
      NSMicrophoneUsageDescription:
        'Halftone uses the microphone for the AI DJ voice input. Only active when you tap the mic button.',
      // CarPlay
      UIApplicationSceneManifest: {
        UIApplicationSupportsMultipleScenes: true,
        UISceneConfigurations: {
          CPTemplateApplicationSceneSessionRoleApplication: [
            {
              UISceneClassName: 'CPTemplateApplicationScene',
              UISceneConfigurationName: 'Halftone CarPlay',
              UISceneDelegateClassName: 'HalftoneCarPlaySceneDelegate',
            },
          ],
        },
      },
    },
    entitlements: {
      'com.apple.developer.carplay-audio': true,
      'com.apple.developer.carplay-communication': false,
      'com.apple.developer.carplay-navigation': false,
      'aps-environment': 'production',
    },
    associatedDomains: ['applinks:halftone.fm', 'applinks:gethalftone.app'],
    privacyManifests: {
      NSPrivacyAccessedAPITypes: [
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryFileTimestamp',
          NSPrivacyAccessedAPITypeReasons: ['C617.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategorySystemBootTime',
          NSPrivacyAccessedAPITypeReasons: ['35F9.1'],
        },
        {
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryDiskSpace',
          NSPrivacyAccessedAPITypeReasons: ['E174.1'],
        },
      ],
    },
  },

  android: {
    package: 'fm.halftone.app',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#F4EFE6',
    },
    permissions: [
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
      'android.permission.RECEIVE_BOOT_COMPLETED',
      'android.permission.INTERNET',
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.WAKE_LOCK',
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
    googleServicesFile: undefined, // no firebase yet
  },

  plugins: [
    'expo-router',
    'expo-font',
    'expo-secure-store',
    'expo-sqlite',
    'expo-task-manager',
    [
      'expo-notifications',
      {
        icon: './assets/notification-icon.png',
        color: '#FF4D2E',
        sounds: [],
      },
    ],
    [
      'expo-build-properties',
      {
        ios: {
          deploymentTarget: '16.0',
          useFrameworks: 'static',
          newArchEnabled: true,
        },
        android: {
          compileSdkVersion: 35,
          targetSdkVersion: 35,
          minSdkVersion: 26,
          buildToolsVersion: '35.0.0',
          newArchEnabled: true,
          enableProguardInReleaseBuilds: true,
        },
      },
    ],
    [
      'react-native-track-player',
      {
        playInBackground: true,
        notificationCapabilities: ['play', 'pause', 'stop', 'next', 'previous', 'seek'],
        compactCapabilities: ['play', 'pause', 'next'],
      },
    ],
    // Local native modules (Phase 1 — Swift/Kotlin stubs; Phase 2 — full impl)
    './modules/LiveActivity/app.plugin.js',
    './modules/MusicKitNative/app.plugin.js',
    './modules/LockScreenArt/app.plugin.js',
    './modules/CarPlay/app.plugin.js',
    './modules/AndroidAuto/app.plugin.js',
  ],

  experiments: {
    typedRoutes: true,
  },

  extra: {
    eas: {
      projectId: 'REPLACE_WITH_EAS_PROJECT_ID',
    },
    // Production web app on Vercel — edge functions live under /api/* there.
    // Override via the API_BASE_URL env var when pointing at a preview deploy
    // or a local Vercel dev (`npx vercel dev` → http://localhost:3000).
    apiBaseUrl: process.env.API_BASE_URL ?? 'https://halftone.fm',
    webBaseUrl: process.env.WEB_BASE_URL ?? 'https://halftone.fm',
    sentryDsn: process.env.SENTRY_DSN ?? '',
  },

  owner: 'halftone',

  runtimeVersion: {
    policy: 'appVersion',
  },

  updates: {
    url: 'https://u.expo.dev/REPLACE_WITH_EAS_PROJECT_ID',
    fallbackToCacheTimeout: 0,
  },
});
