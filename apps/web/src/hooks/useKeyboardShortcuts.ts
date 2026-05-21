import type { Mood, ToastTone } from '@halftone/state';
import { useEffect } from 'react';
import { useLibraryStore } from '../stores/libraryStore';
import { usePlayerStore } from '../stores/playerStore';
import { useUIStore } from '../stores/uiStore';

const MOOD_KEYS: Record<string, Mood> = {
  '1': 'chill',
  '2': 'focus',
  '3': 'sleep',
  '4': 'trippy',
  '5': 'energy',
};

const MOOD_LABELS: Record<Mood, { label: string; icon: string }> = {
  chill: { label: 'Chill', icon: '😌' },
  focus: { label: 'Focus', icon: '🎯' },
  sleep: { label: 'Sleep', icon: '🌙' },
  trippy: { label: 'Trippy', icon: '🌀' },
  energy: { label: 'Energy', icon: '⚡' },
};

function toast(message: string, tone: ToastTone = 'info', description?: string): void {
  useUIStore.getState().pushToast({ message, tone, description });
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (target.isContentEditable) return true;
  return false;
}

export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const handler = (event: KeyboardEvent): void => {
      const ui = useUIStore.getState();

      if (event.key === 'Escape') {
        if (ui.showHelp) {
          ui.setShowHelp(false);
        } else if (ui.openPanels.length > 0) {
          ui.closeAllPanels();
        } else if (ui.showDetail) {
          ui.setShowDetail(false);
        } else if (ui.searchQuery) {
          ui.setSearchQuery('');
        } else if (ui.sidebarOpen) {
          ui.setSidebarOpen(false);
        }
        if (isEditableElement(event.target)) {
          (event.target as HTMLElement).blur();
        }
        return;
      }

      // Cmd/Ctrl+K opens the command palette from anywhere (even when an
      // input is focused), so it slots into the "global" tier.
      if ((event.metaKey || event.ctrlKey) && (event.key === 'k' || event.key === 'K')) {
        event.preventDefault();
        window.dispatchEvent(new CustomEvent('halftone:toggle-command-palette'));
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableElement(event.target)) return;

      const player = usePlayerStore.getState();
      const library = useLibraryStore.getState();

      switch (event.key) {
        case ' ':
        case 'Spacebar': {
          event.preventDefault();
          player.togglePlay();
          toast(player.isPlaying ? 'Paused' : 'Playing', 'info');
          break;
        }
        case 'ArrowLeft': {
          event.preventDefault();
          player.prev();
          break;
        }
        case 'ArrowRight': {
          event.preventDefault();
          player.next();
          break;
        }
        case 'ArrowUp': {
          event.preventDefault();
          const next = Math.min(1, player.volume + 0.05);
          player.setVolume(next);
          break;
        }
        case 'ArrowDown': {
          event.preventDefault();
          const next = Math.max(0, player.volume - 0.05);
          player.setVolume(next);
          break;
        }
        case 'm':
        case 'M': {
          if (event.shiftKey) {
            ui.toggleMiniMode();
            toast(ui.miniMode ? 'Exited mini player' : 'Mini player mode', 'info');
          } else {
            player.toggleMute();
            toast(player.isMuted ? 'Unmuted' : 'Muted', 'info');
          }
          break;
        }
        case 'r':
        case 'R': {
          player.random();
          break;
        }
        case 't':
        case 'T':
        case 'v':
        case 'V': {
          // V and T both cycle the visualizer. T was the original binding;
          // V is documented in Settings/About and was previously a silent
          // no-op (qa/live-functional/REPORT.md fail #5).
          player.cycleVisualizer();
          toast(`Visualizer: ${usePlayerStore.getState().visualizerMode}`, 'info');
          break;
        }
        case 'f':
        case 'F': {
          if (player.currentStation) {
            const wasFav = library.favorites.includes(player.currentStation.id);
            library.toggleFavorite(player.currentStation.id);
            toast(
              wasFav
                ? `Removed ${player.currentStation.name} from favorites`
                : `Added ${player.currentStation.name} to favorites`,
              wasFav ? 'info' : 'success',
            );
          }
          break;
        }
        case 'q':
        case 'Q': {
          ui.togglePanel('queue');
          break;
        }
        case 'h':
        case 'H': {
          ui.togglePanel('history');
          break;
        }
        case 'd':
        case 'D': {
          event.preventDefault();
          ui.setActiveSection(ui.activeSection === 'discover' ? 'stations' : 'discover');
          toast(ui.activeSection === 'discover' ? 'Stations' : 'Discover', 'info');
          break;
        }
        case 'l':
        case 'L': {
          event.preventDefault();
          ui.setActiveSection(ui.activeSection === 'library' ? 'stations' : 'library');
          toast(ui.activeSection === 'library' ? 'Stations' : 'Library', 'info');
          break;
        }
        case '0': {
          event.preventDefault();
          ui.toggleMiniMode();
          break;
        }
        case 's':
        case 'S': {
          if (player.currentStation) {
            library.addSavedSong({
              stationName: player.currentStation.name,
              genre: player.currentStation.genre,
              icon: player.currentStation.icon,
              color: player.currentStation.color,
            });
            toast('Song saved', 'success', player.currentStation.name);
          }
          break;
        }
        case '/': {
          event.preventDefault();
          // Focus the search input — dispatch a custom event that search.tsx picks up.
          window.dispatchEvent(new CustomEvent('halftone:focus-search'));
          break;
        }
        case '?': {
          event.preventDefault();
          ui.setShowHelp(!ui.showHelp);
          break;
        }
        case ',': {
          event.preventDefault();
          ui.togglePanel('settings');
          break;
        }
        default: {
          if (MOOD_KEYS[event.key]) {
            const mood = MOOD_KEYS[event.key];
            const wasActive = ui.activeMoodFilter === mood;
            ui.setActiveMoodFilter(wasActive ? null : mood);
            const def = MOOD_LABELS[mood];
            toast(
              wasActive ? `Cleared ${def.label} filter` : `${def.icon} ${def.label} mood`,
              'info',
            );
          }
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}
