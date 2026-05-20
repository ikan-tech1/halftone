import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { AmbientSoundType } from './types/station';

export interface AmbientPreset {
  id: string;
  name: string;
  icon: string;
  volumes: Partial<Record<AmbientSoundType, number>>;
  isBuiltin?: boolean;
}

interface AmbientStore {
  enabled: boolean;
  volumes: Record<AmbientSoundType, number>;
  masterVolume: number;
  customPresets: AmbientPreset[];
  activePresetId: string | null;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  setVolume: (type: AmbientSoundType, value: number) => void;
  setMasterVolume: (value: number) => void;
  resetVolumes: () => void;
  applyPreset: (preset: AmbientPreset) => void;
  saveCustomPreset: (name: string) => void;
  deleteCustomPreset: (id: string) => void;
}

export const AMBIENT_TYPES: AmbientSoundType[] = [
  'rain',
  'thunder',
  'ocean',
  'wind',
  'fire',
  'forest',
  'crickets',
  'white',
  'pink',
  'brown',
];

const DEFAULT_VOLUMES: Record<AmbientSoundType, number> = {
  rain: 0,
  ocean: 0,
  white: 0,
  pink: 0,
  brown: 0,
  wind: 0,
  fire: 0,
  thunder: 0,
  forest: 0,
  crickets: 0,
};

export const BUILTIN_PRESETS: AmbientPreset[] = [
  {
    id: 'rainy-night',
    name: 'Rainy Night',
    icon: '🌧️',
    volumes: { rain: 0.7, thunder: 0.35, wind: 0.18 },
    isBuiltin: true,
  },
  {
    id: 'cozy-fire',
    name: 'Cozy Fire',
    icon: '🔥',
    volumes: { fire: 0.6, brown: 0.3, crickets: 0.15 },
    isBuiltin: true,
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    icon: '🌊',
    volumes: { ocean: 0.7, wind: 0.3 },
    isBuiltin: true,
  },
  {
    id: 'deep-forest',
    name: 'Deep Forest',
    icon: '🌲',
    volumes: { forest: 0.65, wind: 0.25, crickets: 0.25 },
    isBuiltin: true,
  },
  {
    id: 'focus-static',
    name: 'Focus Static',
    icon: '🎯',
    volumes: { pink: 0.55, brown: 0.2 },
    isBuiltin: true,
  },
];

export const useAmbientStore = create<AmbientStore>()(
  persist(
    (set, get) => ({
      enabled: false,
      volumes: DEFAULT_VOLUMES,
      masterVolume: 0.5,
      customPresets: [],
      activePresetId: null,

      setEnabled: (enabled) => set({ enabled }),
      toggleEnabled: () => set((state) => ({ enabled: !state.enabled })),
      setVolume: (type, value) =>
        set((state) => ({
          volumes: { ...state.volumes, [type]: Math.max(0, Math.min(1, value)) },
          // User dragged a slider — invalidate the active preset marker.
          activePresetId: null,
        })),
      setMasterVolume: (value) => set({ masterVolume: Math.max(0, Math.min(1, value)) }),
      resetVolumes: () => set({ volumes: DEFAULT_VOLUMES, activePresetId: null }),

      applyPreset: (preset) => {
        const next: Record<AmbientSoundType, number> = { ...DEFAULT_VOLUMES };
        for (const [type, value] of Object.entries(preset.volumes)) {
          next[type as AmbientSoundType] = value ?? 0;
        }
        set({ volumes: next, enabled: true, activePresetId: preset.id });
      },

      saveCustomPreset: (name) => {
        const volumes = get().volumes;
        const nonZero: Partial<Record<AmbientSoundType, number>> = {};
        for (const [type, value] of Object.entries(volumes)) {
          if (value > 0.01) nonZero[type as AmbientSoundType] = value;
        }
        if (Object.keys(nonZero).length === 0) return;
        const id = `custom-${Date.now().toString(36)}`;
        const preset: AmbientPreset = {
          id,
          name,
          icon: '✨',
          volumes: nonZero,
        };
        set((state) => ({
          customPresets: [...state.customPresets, preset],
          activePresetId: id,
        }));
      },

      deleteCustomPreset: (id) =>
        set((state) => ({
          customPresets: state.customPresets.filter((p) => p.id !== id),
          activePresetId: state.activePresetId === id ? null : state.activePresetId,
        })),
    }),
    {
      name: 'halftone-ambient',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => {
        const p = (persisted ?? {}) as Partial<{
          enabled: boolean;
          volumes: Record<string, number>;
          masterVolume: number;
          customPresets: AmbientPreset[];
          activePresetId: string | null;
        }>;
        return {
          enabled: p.enabled ?? false,
          volumes: { ...DEFAULT_VOLUMES, ...(p.volumes ?? {}) } as Record<AmbientSoundType, number>,
          masterVolume: p.masterVolume ?? 0.5,
          customPresets: p.customPresets ?? [],
          activePresetId: p.activePresetId ?? null,
        } as Partial<AmbientStore>;
      },
    },
  ),
);
