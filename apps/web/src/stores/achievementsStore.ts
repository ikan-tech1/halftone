import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AchievementId =
  | 'first-listen'
  | 'night-owl'
  | 'explorer'
  | 'devotee'
  | 'marathon'
  | 'curator'
  | 'streak-7'
  | 'streak-30'
  | 'globe-trotter'
  | 'mood-master';

export interface AchievementDef {
  id: AchievementId;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-listen',
    name: 'First Listen',
    description: 'Played your very first station.',
    icon: '🎧',
    color: '#06b6d4',
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    description: 'Tuned in after 2am IST.',
    icon: '🦉',
    color: '#818cf8',
  },
  {
    id: 'explorer',
    name: 'Explorer',
    description: 'Played 10 different stations.',
    icon: '🧭',
    color: '#a855f7',
  },
  {
    id: 'devotee',
    name: 'Devotee',
    description: 'Played the same station 10 times.',
    icon: '💎',
    color: '#ec4899',
  },
  {
    id: 'marathon',
    name: 'Marathon',
    description: 'Listened for 2+ hours in a day.',
    icon: '🏃',
    color: '#f97316',
  },
  {
    id: 'curator',
    name: 'Curator',
    description: 'Favourited 5 stations.',
    icon: '💜',
    color: '#f472b6',
  },
  {
    id: 'streak-7',
    name: 'Weeklong',
    description: '7-day listening streak.',
    icon: '🔥',
    color: '#fbbf24',
  },
  {
    id: 'streak-30',
    name: 'Devout',
    description: '30-day listening streak.',
    icon: '🌟',
    color: '#facc15',
  },
  {
    id: 'globe-trotter',
    name: 'Globe-trotter',
    description: 'Played at least one station from every source.',
    icon: '🌍',
    color: '#34d399',
  },
  {
    id: 'mood-master',
    name: 'Mood Master',
    description: 'Played stations from every mood.',
    icon: '🎭',
    color: '#a78bfa',
  },
];

interface AchievementsStore {
  unlocked: Partial<Record<AchievementId, number>>;
  unlock: (id: AchievementId) => boolean;
  reset: () => void;
}

export const useAchievementsStore = create<AchievementsStore>()(
  persist(
    (set, get) => ({
      unlocked: {},
      unlock: (id) => {
        if (get().unlocked[id]) return false;
        set((state) => ({
          unlocked: { ...state.unlocked, [id]: Date.now() },
        }));
        return true;
      },
      reset: () => set({ unlocked: {} }),
    }),
    {
      name: 'halftone-achievements',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
