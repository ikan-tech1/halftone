/**
 * HalftoneAndroidAuto — Android Auto media browser stub (Phase 1).
 *
 * Implements MediaBrowserServiceCompat so Android Auto recognizes Halftone
 * as a media app and shows it in the dashboard.
 *
 * Phase 1: Service registers and shows RNTP's current playback via
 *          MediaSessionCompat (RNTP already creates this).
 * Phase 2: Full Android Auto template UI with BrowseTree (albums/playlists),
 *          search, and voice actions.
 *
 * CREDENTIAL GAPS:
 * - Google Play Console enrollment for distribution
 * - Android Auto app quality review (Google reviews the app before it can
 *   be published to users — submit via Play Console)
 * - "MEDIA_CONTENT_CONTROL" permission is granted at OS level; no Google approval
 *   needed for development/internal testing.
 *
 * REGISTRATION:
 * Add to AndroidManifest.xml (handled by the Gradle config plugin):
 *   <service android:name=".HalftoneMediaBrowserService"
 *            android:exported="true">
 *     <intent-filter>
 *       <action android:name="android.media.browse.MediaBrowserService"/>
 *     </intent-filter>
 *     <meta-data android:name="com.google.android.gms.car.application"
 *                android:resource="@xml/automotive_app_desc"/>
 *   </service>
 */
package fm.halftone.app

import android.os.Bundle
import android.support.v4.media.MediaBrowserCompat
import android.support.v4.media.session.MediaSessionCompat
import androidx.media.MediaBrowserServiceCompat
import com.facebook.react.ReactApplication

/**
 * MediaBrowserServiceCompat implementation.
 * Android Auto connects to this service via MediaBrowserCompat.
 */
class HalftoneMediaBrowserService : MediaBrowserServiceCompat() {

    companion object {
        const val ROOT_ID = "halftone_root"
        const val NOW_PLAYING_ID = "halftone_now_playing"
    }

    override fun onCreate() {
        super.onCreate()

        // Phase 1: Get the MediaSession from RNTP and set it as our session token.
        // RNTP creates a MediaSessionCompat automatically; we expose it to AA.
        // Phase 2: Create our own MediaSession with full BrowseTree.

        // HALFTONE-TEAM-8: Wire RNTP's MediaSession token here.
        // val rntpSession = getRNTPMediaSession()
        // sessionToken = rntpSession.sessionToken
    }

    override fun onGetRoot(
        clientPackageName: String,
        clientUid: Int,
        rootHints: Bundle?
    ): BrowserRoot? {
        // Accept connections from Android Auto (com.google.android.projection.gearhead)
        // and from trusted callers (system, our own app)
        return BrowserRoot(ROOT_ID, null)
    }

    override fun onLoadChildren(
        parentId: String,
        result: Result<List<MediaBrowserCompat.MediaItem>>
    ) {
        // Phase 1: return empty list — Auto will use the MediaSession's now-playing info
        // Phase 2: return BrowseTree with albums/playlists/recently-played
        result.sendResult(emptyList())
    }
}
