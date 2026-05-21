export type ActiveView = 'all' | 'discover' | 'library' | 'settings';

/**
 * The four canvases the app supports — mirrors `ThemeName` in station.ts.
 * Per DESIGN_MANIFESTO §3.
 */
export type ThemeName = 'newsprint' | 'press-black' | 'bruise' | 'adaptive';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}
