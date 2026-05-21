/**
 * @halftone/audio — typed error classes.
 *
 * Thrown at runtime when a provider feature is not yet implemented.
 * Consumers (web ErrorBoundary, mobile error handler) catch these to show
 * friendly UX messages rather than raw stack traces.
 */

/**
 * Thrown when MusicKit-backed playback is attempted before the Apple Music
 * client (implemented by @halftone/data) has been wired into QueueManager.
 *
 * HALFTONE-TEAM-6: Remove this error once AppleAdapter is complete.
 */
export class MusicKitNotImplementedError extends Error {
  readonly trackId: string;

  constructor(message: string, trackId?: string) {
    super(message);
    this.name = 'MusicKitNotImplementedError';
    this.trackId = trackId ?? 'unknown';

    // Maintain proper prototype chain for instanceof checks across transpile targets.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
