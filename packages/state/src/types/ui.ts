export type ActiveView = 'all' | 'discover' | 'library' | 'settings';

export type ThemeName = 'cosmic' | 'sunset' | 'forest' | 'mono';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}
