import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface RatingsStore {
  ratings: Record<string, number>;
  setRating: (stationId: string, value: number) => void;
  clearRating: (stationId: string) => void;
  getRating: (stationId: string) => number;
}

export const useRatingsStore = create<RatingsStore>()(
  persist(
    (set, get) => ({
      ratings: {},
      setRating: (stationId, value) => {
        const clamped = Math.max(0, Math.min(5, Math.round(value)));
        set((state) => {
          if (clamped === 0) {
            const next = { ...state.ratings };
            delete next[stationId];
            return { ratings: next };
          }
          return { ratings: { ...state.ratings, [stationId]: clamped } };
        });
      },
      clearRating: (stationId) =>
        set((state) => {
          const next = { ...state.ratings };
          delete next[stationId];
          return { ratings: next };
        }),
      getRating: (stationId) => get().ratings[stationId] ?? 0,
    }),
    {
      name: 'halftone-ratings',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
