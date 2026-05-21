export type ActiveView = 'all' | 'discover' | 'library' | 'settings';

// Local alias — the canonical type lives in `@halftone/state`.
export type ThemeName = 'newsprint' | 'press-black' | 'bruise' | 'adaptive';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}
