import type { Station } from '@halftone/state';

export type StationSource = Station['source'];

export interface SourceDefinition {
  id: StationSource;
  label: string;
  description: string;
}

export const SOURCES: SourceDefinition[] = [
  { id: 'somafm', label: 'SomaFM', description: 'Listener-supported, commercial-free indie' },
  { id: 'rp', label: 'Radio Paradise', description: 'Eclectic curated mixes, high bitrate' },
  { id: 'lainon', label: 'Lainon', description: 'Lo-fi and synthwave streams' },
  { id: 'other', label: 'Other', description: 'Independent stations' },
];

export function getSourceLabel(source: StationSource): string {
  return SOURCES.find((s) => s.id === source)?.label ?? source;
}
