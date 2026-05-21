/**
 * `cn` — class-name joiner. Thin wrapper around `clsx` so consumers don't
 * need a direct dep. Use it everywhere we conditionally compose class names.
 */

import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
