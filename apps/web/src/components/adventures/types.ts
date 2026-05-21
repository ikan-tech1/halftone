/**
 * Shared types for the Adventures surface.
 *
 * The preview state lives in the route and is rendered by PreviewPanel.
 * Keeping it here lets every adventures component import the discriminated
 * union without circular imports.
 */

import type { CatalogTrack } from '../../stores/playerStore';

export type PreviewState =
  | { kind: 'idle' }
  | { kind: 'planning'; fromTitle: string; toTitle: string }
  | { kind: 'ready'; tracks: CatalogTrack[]; narration: string[] }
  | { kind: 'error'; message: string };
