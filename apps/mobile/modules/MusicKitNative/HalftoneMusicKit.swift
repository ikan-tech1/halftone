/**
 * HalftoneMusicKit — iOS native MusicKit framework bridge.
 *
 * Uses Apple's first-party MusicKit framework (not the JS SDK) for:
 * - Better audio quality (256kbps AAC, Dolby Atmos, Lossless)
 * - Direct AVQueuePlayer routing (no hidden web view)
 * - CarPlay / Now Playing integration at the OS level
 * - Library sync without polling
 *
 * CREDENTIAL GAPS:
 * 1. Apple Developer Program enrollment (fm.halftone.app bundle ID)
 * 2. MusicKit entitlement enabled in App Store Connect
 * 3. Developer token: an ES256 JWT signed with your MusicKit private key.
 *    Generate at: developer.apple.com → Certificates, IDs & Profiles → Keys
 *    Store the token in your EAS secrets, not in the repo.
 *
 * DEVELOPER TOKEN GENERATION (Phase 1: client-side static token, max 6 months):
 *   kid: your Key ID from developer.apple.com
 *   iss: your Team ID
 *   iat/exp: issued/expiry (max 15,777,000 seconds = 6 months)
 *   Signed with ES256 (P-256 curve) using your private key (.p8 file)
 *
 * Phase 2: rotate token server-side via our Cloudflare Worker at /auth/musickit-token
 */
import Foundation
import MusicKit
import MediaPlayer
import React

@objc(HalftoneMusicKit)
class HalftoneMusicKitModule: NSObject {

  // MARK: - Authorization

  @objc func authorize(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      // Request user authorization
      let status = await MusicAuthorization.request()

      // Check subscription status
      var subscribed = false
      if status == .authorized {
        do {
          let subscription = try await MusicSubscription.current
          subscribed = subscription.canPlayCatalogContent
        } catch {
          // Not subscribed or can't determine — continue gracefully
        }
      }

      resolve([
        "authorized": status == .authorized,
        "subscribed": subscribed,
      ])
    }
  }

  @objc func getAuthorizationStatus(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    let status = MusicAuthorization.currentStatus

    Task {
      var subscribed = false
      if status == .authorized {
        do {
          let subscription = try await MusicSubscription.current
          subscribed = subscription.canPlayCatalogContent
        } catch {}
      }
      resolve([
        "authorized": status == .authorized,
        "subscribed": subscribed,
      ])
    }
  }

  // MARK: - Library

  @objc func getLibraryTracks(
    _ limit: NSNumber,
    offset: NSNumber,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        var request = MusicLibraryRequest<Song>()
        request.limit = limit.intValue
        request.offset = offset.intValue
        let response = try await request.response()
        let tracks = response.items.map { song -> [String: Any] in
          var dict: [String: Any] = [
            "id": song.id.rawValue,
            "title": song.title,
            "artistName": song.artistName,
            "albumTitle": song.albumTitle ?? "",
            "durationMs": Int((song.duration ?? 0) * 1000),
            "artworkUrl": song.artwork.map { art in
              art.url(width: 500, height: 500)?.absoluteString ?? ""
            } ?? "",
          ]
          if let isrc = song.isrc {
            dict["isrc"] = isrc
          }
          return dict
        }
        resolve(tracks)
      } catch {
        reject("E_LIBRARY_FETCH", error.localizedDescription, error)
      }
    }
  }

  // MARK: - Catalog Search

  @objc func searchCatalog(
    _ query: String,
    limit: NSNumber,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        var searchRequest = MusicCatalogSearchRequest(
          term: query,
          types: [Song.self, Album.self, Artist.self]
        )
        searchRequest.limit = limit.intValue
        let response = try await searchRequest.response()

        let tracks = response.songs.map { song -> [String: Any] in
          return [
            "id": song.id.rawValue,
            "title": song.title,
            "artistName": song.artistName,
            "albumTitle": song.albumTitle ?? "",
            "durationMs": Int((song.duration ?? 0) * 1000),
            "artworkUrl": song.artwork.map { art in
              art.url(width: 500, height: 500)?.absoluteString ?? ""
            } ?? "",
          ]
        }
        resolve(tracks)
      } catch {
        reject("E_SEARCH_FAILED", error.localizedDescription, error)
      }
    }
  }

  // MARK: - Playback

  @objc func setQueue(
    _ trackIds: [String],
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        let musicIds = trackIds.map { MusicItemID($0) }
        let songs = try await Song.ids(musicIds)
        try await ApplicationMusicPlayer.shared.queue = ApplicationMusicPlayer.Queue(for: songs)
        resolve(nil)
      } catch {
        reject("E_SET_QUEUE", error.localizedDescription, error)
      }
    }
  }

  @objc func play(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        try await ApplicationMusicPlayer.shared.play()
        resolve(nil)
      } catch {
        reject("E_PLAY", error.localizedDescription, error)
      }
    }
  }

  @objc func pause(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    ApplicationMusicPlayer.shared.pause()
    resolve(nil)
  }

  @objc func skipToNext(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        try await ApplicationMusicPlayer.shared.skipToNextEntry()
        resolve(nil)
      } catch {
        reject("E_SKIP_NEXT", error.localizedDescription, error)
      }
    }
  }

  @objc func skipToPrevious(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    Task {
      do {
        try await ApplicationMusicPlayer.shared.skipToPreviousEntry()
        resolve(nil)
      } catch {
        reject("E_SKIP_PREV", error.localizedDescription, error)
      }
    }
  }

  @objc func seekTo(
    _ seconds: NSNumber,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    let position = TimeInterval(truncating: seconds)
    ApplicationMusicPlayer.shared.playbackTime = position
    resolve(nil)
  }

  @objc func setVolume(
    _ volume: NSNumber,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    MPVolumeView.setVolume(Float(truncating: volume))
    resolve(nil)
  }

  // MARK: - Now Playing (lock screen + Control Centre)

  /**
   * Surface current track metadata to MPNowPlayingInfoCenter so that the
   * lock screen, Control Centre, CarPlay, and Watch all show the right info.
   *
   * Call after setQueue() + play() and whenever the track changes.
   * react-native-track-player does this for its own queue; this method
   * is for the native MusicKit player (ApplicationMusicPlayer).
   */
  @objc func updateNowPlayingInfo(
    _ title: String,
    artist: String,
    album: String,
    durationSeconds: NSNumber,
    artworkUrl: String,
    resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    var info: [String: Any] = [
      MPMediaItemPropertyTitle: title,
      MPMediaItemPropertyArtist: artist,
      MPMediaItemPropertyAlbumTitle: album,
      MPMediaItemPropertyPlaybackDuration: durationSeconds.doubleValue,
      MPNowPlayingInfoPropertyElapsedPlaybackTime:
        ApplicationMusicPlayer.shared.playbackTime,
      MPNowPlayingInfoPropertyPlaybackRate:
        ApplicationMusicPlayer.shared.state.playbackStatus == .playing ? 1.0 : 0.0,
    ]

    // Fetch artwork asynchronously — don't block the resolve
    if let url = URL(string: artworkUrl) {
      Task {
        if let data = try? Data(contentsOf: url),
           let image = UIImage(data: data) {
          let artwork = MPMediaItemArtwork(boundsSize: image.size) { _ in image }
          info[MPMediaItemPropertyArtwork] = artwork
          MPNowPlayingInfoCenter.default().nowPlayingInfo = info
        }
      }
    }

    MPNowPlayingInfoCenter.default().nowPlayingInfo = info
    resolve(nil)
  }

  /**
   * Returns the currently-queued track from ApplicationMusicPlayer, or nil
   * if nothing is queued. Used by JS to sync the RN state layer.
   */
  @objc func getNowPlayingTrack(
    _ resolve: @escaping RCTPromiseResolveBlock,
    reject: @escaping RCTPromiseRejectBlock
  ) {
    guard let entry = ApplicationMusicPlayer.shared.queue.currentEntry,
          case .song(let song) = entry.item else {
      resolve(nil)
      return
    }
    resolve([
      "id": song.id.rawValue,
      "title": song.title,
      "artistName": song.artistName,
      "albumTitle": song.albumTitle ?? "",
      "durationMs": Int((song.duration ?? 0) * 1000),
      "artworkUrl": song.artwork.map { $0.url(width: 500, height: 500)?.absoluteString ?? "" } ?? "",
    ])
  }

  @objc static func requiresMainQueueSetup() -> Bool { false }
}
