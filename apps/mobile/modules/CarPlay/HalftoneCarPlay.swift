/**
 * HalftoneCarPlay — CarPlay audio stub (Phase 1).
 *
 * Phase 1: Register as a CarPlay audio app so the entitlement is active
 *           and the app appears in the CarPlay dashboard.
 * Phase 2: Full CPListTemplate UI with album/playlist browsing and Now Playing.
 *
 * CREDENTIAL GAPS:
 * - "com.apple.developer.carplay-audio" entitlement (done in app.config.ts)
 * - CarPlay entitlement must be requested through Apple's CarPlay entitlement
 *   request form: developer.apple.com/carplay/
 * - The entitlement is NOT automatically available — Apple approves per-app.
 *
 * ARCHITECTURE NOTE:
 * CarPlay runs in its own UIScene separate from the main app scene.
 * The CPTemplateApplicationScene is declared in Info.plist (done in app.config.ts).
 * We register a HalftoneCarPlaySceneDelegate that handles CPNowPlayingTemplate.
 */
import CarPlay
import Foundation
import UIKit

class HalftoneCarPlaySceneDelegate: UIResponder, CPTemplateApplicationSceneDelegate {

  var interfaceController: CPInterfaceController?

  // Called when CarPlay connects
  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didConnect interfaceController: CPInterfaceController
  ) {
    self.interfaceController = interfaceController

    // Phase 1: Show Now Playing template immediately
    // Phase 2: Full browse/search/library UI
    let nowPlayingTemplate = CPNowPlayingTemplate.shared
    nowPlayingTemplate.isAlbumArtistButtonEnabled = false
    nowPlayingTemplate.isUpNextButtonEnabled = true

    interfaceController.setRootTemplate(nowPlayingTemplate, animated: true) { _, error in
      if let error {
        print("[CarPlay] setRootTemplate failed:", error)
      }
    }
  }

  func templateApplicationScene(
    _ templateApplicationScene: CPTemplateApplicationScene,
    didDisconnect interfaceController: CPInterfaceController
  ) {
    self.interfaceController = nil
  }
}
