import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StationGroup } from './types/station';
// HALFTONE-TEAM-6: Replace STATIONS with the radioProvider catalog once available
// For now, groups initialize with empty stationIds — users can add tracks manually
const STATIONS: Array<{ id: string; tags: string[]; moods: string[] }> = [];

interface GroupsStore {
  groups: StationGroup[];
  hasInitialized: boolean;
  initializeDefaults: () => void;
  createGroup: (input: { name: string; icon?: string; color?: string }) => string;
  renameGroup: (id: string, name: string) => void;
  deleteGroup: (id: string) => void;
  toggleCollapsed: (id: string) => void;
  addStationToGroup: (groupId: string, stationId: string) => void;
  removeStationFromGroup: (groupId: string, stationId: string) => void;
  moveStation: (stationId: string, fromGroup: string, toGroup: string) => void;
  reset: () => void;
}

const DEFAULT_GROUPS: Omit<StationGroup, 'stationIds'>[] = [
  {
    id: 'group-ambient',
    name: 'Ambient',
    icon: '🌌',
    color: '#6366f1',
    collapsed: false,
    isDefault: true,
  },
  {
    id: 'group-electronic',
    name: 'Electronic',
    icon: '🎛️',
    color: '#a855f7',
    collapsed: true,
    isDefault: true,
  },
  {
    id: 'group-chill',
    name: 'Chill',
    icon: '🌊',
    color: '#06b6d4',
    collapsed: true,
    isDefault: true,
  },
  {
    id: 'group-focus',
    name: 'Focus',
    icon: '🎯',
    color: '#34d399',
    collapsed: true,
    isDefault: true,
  },
  {
    id: 'group-sleep',
    name: 'Sleep',
    icon: '🌙',
    color: '#818cf8',
    collapsed: true,
    isDefault: true,
  },
];

function buildDefaultGroups(): StationGroup[] {
  return DEFAULT_GROUPS.map((g) => {
    const matchTag = g.id.replace('group-', '');
    const stationIds = STATIONS.filter((s) => {
      if (matchTag === 'ambient') return s.tags.includes('ambient') || s.tags.includes('drone');
      if (matchTag === 'electronic')
        return (
          s.tags.includes('electronic') ||
          s.tags.includes('synthwave') ||
          s.tags.includes('idm') ||
          s.tags.includes('glitch') ||
          s.tags.includes('house')
        );
      if (matchTag === 'chill') return s.moods.includes('chill');
      if (matchTag === 'focus') return s.moods.includes('focus');
      if (matchTag === 'sleep') return s.moods.includes('sleep');
      return false;
    }).map((s) => s.id);
    return { ...g, stationIds };
  });
}

export const useGroupsStore = create<GroupsStore>()(
  persist(
    (set, get) => ({
      groups: [],
      hasInitialized: false,

      initializeDefaults: () => {
        if (get().hasInitialized && get().groups.length > 0) return;
        set({ groups: buildDefaultGroups(), hasInitialized: true });
      },

      createGroup: ({ name, icon = '✨', color = '#a855f7' }) => {
        const id = `group-${crypto.randomUUID().slice(0, 8)}`;
        set((state) => ({
          groups: [...state.groups, { id, name, icon, color, stationIds: [], collapsed: false }],
        }));
        return id;
      },

      renameGroup: (id, name) =>
        set((state) => ({
          groups: state.groups.map((g) => (g.id === id ? { ...g, name } : g)),
        })),

      deleteGroup: (id) => set((state) => ({ groups: state.groups.filter((g) => g.id !== id) })),

      toggleCollapsed: (id) =>
        set((state) => ({
          groups: state.groups.map((g) => (g.id === id ? { ...g, collapsed: !g.collapsed } : g)),
        })),

      addStationToGroup: (groupId, stationId) =>
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId && !g.stationIds.includes(stationId)
              ? { ...g, stationIds: [...g.stationIds, stationId] }
              : g,
          ),
        })),

      removeStationFromGroup: (groupId, stationId) =>
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? { ...g, stationIds: g.stationIds.filter((id) => id !== stationId) }
              : g,
          ),
        })),

      moveStation: (stationId, fromGroup, toGroup) =>
        set((state) => ({
          groups: state.groups.map((g) => {
            if (g.id === fromGroup) {
              return { ...g, stationIds: g.stationIds.filter((id) => id !== stationId) };
            }
            if (g.id === toGroup && !g.stationIds.includes(stationId)) {
              return { ...g, stationIds: [...g.stationIds, stationId] };
            }
            return g;
          }),
        })),

      reset: () => set({ groups: buildDefaultGroups(), hasInitialized: true }),
    }),
    {
      name: 'halftone-groups',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
