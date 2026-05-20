import type { Mood } from '@halftone/state';

export interface MoodDefinition {
  id: Mood;
  label: string;
  icon: string;
  color: string;
  description: string;
  hotkey: string;
}

export const MOODS: MoodDefinition[] = [
  {
    id: 'chill',
    label: 'Chill',
    icon: '🌊',
    color: '#06b6d4',
    description: 'Mellow, soothing, low-tempo. Wind down.',
    hotkey: '1',
  },
  {
    id: 'focus',
    label: 'Focus',
    icon: '🎯',
    color: '#34d399',
    description: 'Steady, repetitive, instrumental. Deep work.',
    hotkey: '2',
  },
  {
    id: 'sleep',
    label: 'Sleep',
    icon: '🌙',
    color: '#818cf8',
    description: 'Ambient, slow, soft. Drift off.',
    hotkey: '3',
  },
  {
    id: 'trippy',
    label: 'Trippy',
    icon: '🌀',
    color: '#a855f7',
    description: 'Psychedelic, hypnotic, otherworldly. Open the mind.',
    hotkey: '4',
  },
  {
    id: 'energy',
    label: 'Energy',
    icon: '⚡',
    color: '#fbbf24',
    description: 'Driving, intense, kinetic. Move.',
    hotkey: '5',
  },
];
