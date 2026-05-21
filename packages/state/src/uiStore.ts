// src/stores/uiStore.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  DiscoverFilter,
  FontSize,
  MiniPlayerPosition,
  PanelId,
  ThemeName,
  Toast,
  ToastTone,
  UIState,
  VisualizerColorSource,
} from './types/station';

interface UIStore extends UIState {
  toasts: Toast[];
  setSidebarOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveSection: (section: UIState['activeSection']) => void;
  setViewMode: (mode: UIState['viewMode']) => void;
  setSearchQuery: (query: string) => void;
  setActiveSourceFilter: (filter: string) => void;
  setActiveMoodFilter: (filter: string | null) => void;
  togglePanel: (panel: PanelId) => void;
  openPanel: (panel: PanelId) => void;
  closePanel: (panel: PanelId) => void;
  closeAllPanels: () => void;
  setTheme: (theme: ThemeName) => void;
  setShowHelp: (show: boolean) => void;
  setShowDetail: (show: boolean) => void;
  setDiscoverFilter: (filter: DiscoverFilter) => void;
  setLibraryTab: (tab: UIState['libraryTab']) => void;
  setOnline: (online: boolean) => void;
  toggleMiniMode: () => void;
  setMiniMode: (mini: boolean) => void;
  setMiniPosition: (pos: MiniPlayerPosition) => void;
  setAnimatedBackground: (enabled: boolean) => void;
  setNowPlayingExpanded: (expanded: boolean) => void;
  toggleNowPlayingExpanded: () => void;
  setFontSize: (size: FontSize) => void;
  setVisualizerColorSource: (source: VisualizerColorSource) => void;
  setCustomVisualizerColor: (color: string) => void;
  setAudioReactivityIntensity: (value: number) => void;
  pushToast: (toast: Omit<Toast, 'id' | 'createdAt'> & { tone?: ToastTone }) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

interface PersistedUIState {
  theme: ThemeName;
  viewMode: UIState['viewMode'];
  libraryTab: UIState['libraryTab'];
  activeSection: UIState['activeSection'];
  sidebarCollapsed: boolean;
  miniMode: boolean;
  miniPosition: MiniPlayerPosition;
  animatedBackground: boolean;
  fontSize: FontSize;
  visualizerColorSource: VisualizerColorSource;
  customVisualizerColor: string;
  audioReactivityIntensity: number;
}

const DEFAULT_MINI_POSITION: MiniPlayerPosition = { x: 24, y: 24 };

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarOpen: false,
      sidebarCollapsed: false,
      activeSection: 'stations',
      viewMode: 'list',
      searchQuery: '',
      activeSourceFilter: 'all',
      activeMoodFilter: null,
      openPanels: [],
      theme: 'newsprint',
      showHelp: false,
      showDetail: false,
      discoverFilter: { type: 'none' },
      libraryTab: 'favorites',
      isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
      miniMode: false,
      miniPosition: DEFAULT_MINI_POSITION,
      animatedBackground: true,
      nowPlayingExpanded: false,
      fontSize: 'medium',
      visualizerColorSource: 'station',
      customVisualizerColor: '#FF4D2E',
      audioReactivityIntensity: 1,
      toasts: [],

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setActiveSection: (section) => set({ activeSection: section }),
      setViewMode: (mode) => set({ viewMode: mode }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      setActiveSourceFilter: (filter) => set({ activeSourceFilter: filter }),
      setActiveMoodFilter: (filter) => set({ activeMoodFilter: filter }),
      togglePanel: (panel) =>
        set((state) => ({
          openPanels: state.openPanels.includes(panel)
            ? state.openPanels.filter((p) => p !== panel)
            : [...state.openPanels, panel],
        })),
      openPanel: (panel) =>
        set((state) => ({
          openPanels: state.openPanels.includes(panel)
            ? state.openPanels
            : [...state.openPanels, panel],
        })),
      closePanel: (panel) =>
        set((state) => ({
          openPanels: state.openPanels.filter((p) => p !== panel),
        })),
      closeAllPanels: () => set({ openPanels: [] }),
      setTheme: (theme) => set({ theme }),
      setShowHelp: (show) => set({ showHelp: show }),
      setShowDetail: (show) => set({ showDetail: show }),
      setDiscoverFilter: (filter) => set({ discoverFilter: filter }),
      setLibraryTab: (tab) => set({ libraryTab: tab }),
      setOnline: (online) => set({ isOnline: online }),
      toggleMiniMode: () => set((state) => ({ miniMode: !state.miniMode })),
      setMiniMode: (mini) => set({ miniMode: mini }),
      setMiniPosition: (pos) => set({ miniPosition: pos }),
      setAnimatedBackground: (enabled) => set({ animatedBackground: enabled }),
      setNowPlayingExpanded: (expanded) => set({ nowPlayingExpanded: expanded }),
      toggleNowPlayingExpanded: () =>
        set((state) => ({ nowPlayingExpanded: !state.nowPlayingExpanded })),
      setFontSize: (size) => set({ fontSize: size }),
      setVisualizerColorSource: (source) => set({ visualizerColorSource: source }),
      setCustomVisualizerColor: (color) => set({ customVisualizerColor: color }),
      setAudioReactivityIntensity: (value) =>
        set({ audioReactivityIntensity: Math.max(0, Math.min(2, value)) }),
      pushToast: ({ message, description, tone = 'info' }) => {
        const toast: Toast = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          message,
          description,
          tone,
          createdAt: Date.now(),
        };
        set((state) => ({ toasts: [...state.toasts, toast].slice(-6) }));
      },
      dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
      clearToasts: () => set({ toasts: [] }),
    }),
    {
      name: 'halftone-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedUIState => ({
        theme: state.theme,
        viewMode: state.viewMode,
        libraryTab: state.libraryTab,
        activeSection: state.activeSection,
        sidebarCollapsed: state.sidebarCollapsed,
        miniMode: state.miniMode,
        miniPosition: state.miniPosition,
        animatedBackground: state.animatedBackground,
        fontSize: state.fontSize,
        visualizerColorSource: state.visualizerColorSource,
        customVisualizerColor: state.customVisualizerColor,
        audioReactivityIntensity: state.audioReactivityIntensity,
      }),
    },
  ),
);
