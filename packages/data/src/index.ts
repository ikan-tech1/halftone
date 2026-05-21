/**
 * @halftone/data — external API clients.
 *
 * Every external service we touch has a typed client here.
 * All clients are pure fetch-based and work in browser, Cloudflare Workers,
 * and React Native (no Node-specific APIs used).
 *
 * Node-only note for Team 8:
 *   - All clients are fetch-based — safe for React Native.
 *   - MusicKitClient references `window.MusicKit` — skip this in RN
 *     (native MusicKit framework is used instead, per BUILD_PLAN.md Team 8).
 *   - SubsonicClient, LrclibClient, MusicBrainzClient, ListenBrainzClient,
 *     LastFmClient, BandsintownClient, SpotifyClient, PodcastIndexClient
 *     are all RN-compatible.
 */

// Apple MusicKit JS wrapper
export * from './apple/index.js';

// OpenSubsonic client
export * from './subsonic/index.js';

// LRCLIB client + LRC parser
export * from './lrclib/index.js';

// MusicBrainz client (rate-limited 1 req/s)
export * from './musicbrainz/index.js';

// ListenBrainz scrobble-out + recommendations
export * from './listenbrainz/index.js';

// last.fm scrobble-out + similar artists
export * from './lastfm/index.js';

// Bandsintown concerts
export * from './bandsintown/index.js';

// Spotify read-only (NO streaming, NO Web Playback SDK)
export * from './spotify/index.js';

// Podcast Index metadata
export * from './podcastindex/index.js';
