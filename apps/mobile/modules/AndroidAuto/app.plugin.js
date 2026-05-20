/**
 * Expo config plugin for Android Auto.
 * Registers HalftoneMediaBrowserService in AndroidManifest.xml.
 */
const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * @param {import('@expo/config-plugins').ExpoConfig} config
 */
function withAndroidAuto(config) {
  return withAndroidManifest(config, (c) => {
    const app = c.modResults.manifest.application?.[0];
    if (!app) return c;

    // Add MediaBrowserService for Android Auto
    const services = app.service ?? [];
    const hasService = services.some(
      (s) => s.$?.['android:name'] === 'fm.halftone.app.HalftoneMediaBrowserService',
    );

    if (!hasService) {
      services.push({
        $: {
          'android:name': 'fm.halftone.app.HalftoneMediaBrowserService',
          'android:exported': 'true',
        },
        'intent-filter': [
          {
            action: [
              {
                $: {
                  'android:name': 'android.media.browse.MediaBrowserService',
                },
              },
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'com.google.android.gms.car.application',
              'android:resource': '@xml/automotive_app_desc',
            },
          },
        ],
      });
      app.service = services;
    }

    return c;
  });
}

module.exports = withAndroidAuto;
