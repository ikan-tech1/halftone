import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Alarm } from './types/station';

interface AlarmStore {
  alarms: Alarm[];
  addAlarm: (alarm: Omit<Alarm, 'id'>) => string;
  updateAlarm: (id: string, patch: Partial<Alarm>) => void;
  deleteAlarm: (id: string) => void;
  toggleAlarm: (id: string) => void;
  snoozeAlarm: (id: string, minutes: number) => void;
}

export const useAlarmStore = create<AlarmStore>()(
  persist(
    (set) => ({
      alarms: [],

      addAlarm: (alarm) => {
        const id = crypto.randomUUID();
        set((state) => ({ alarms: [...state.alarms, { ...alarm, id }] }));
        return id;
      },

      updateAlarm: (id, patch) =>
        set((state) => ({
          alarms: state.alarms.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        })),

      deleteAlarm: (id) => set((state) => ({ alarms: state.alarms.filter((a) => a.id !== id) })),

      toggleAlarm: (id) =>
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, enabled: !a.enabled, snoozedUntil: undefined } : a,
          ),
        })),

      snoozeAlarm: (id, minutes) =>
        set((state) => ({
          alarms: state.alarms.map((a) =>
            a.id === id ? { ...a, snoozedUntil: Date.now() + minutes * 60_000 } : a,
          ),
        })),
    }),
    {
      name: 'halftone-alarms',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
