/**
 * djStore — local UI state for the DJ surface.
 *
 * HALFTONE_SPEC.md §4.7 (DJ) + §5.D (AI & Discovery).
 *
 * Scope: the DJ surface only. Conversation history is held in-memory for
 * the session (not persisted — IDB persistence is queued for Wave 6 under
 * the `dj_conversations` object store in idb.ts). Voice toggle persists
 * to localStorage so it survives reloads.
 *
 * The streaming chat itself drives playerStore directly (playTrack, queue
 * mutations) via the chat route — this store does NOT proxy playback.
 *
 * Forbidden — see HALFTONE_SPEC.md §3.8:
 *   - No "AI" label visible to user (the DJ is the brand)
 *   - No ChatGPT-style bubbles (handled in the components)
 *   - Acid Lime is reserved for the streaming pulse + applied footer
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CatalogTrack } from './playerStore';

// ---------------------------------------------------------------------------
// Tool calls — surfaced as inline cards inside a DJ message
// ---------------------------------------------------------------------------

/**
 * AppliedToolCall — UI record of a queue mutation the DJ fired.
 * Renders as the "Applied to queue" footer on a DJ message with an Undo.
 */
export interface AppliedToolCall {
  id: string;
  /** Which tool the DJ called. Must match the chat API's tool names. */
  name: 'rewrite_queue' | 'add_to_queue' | 'play_now' | 'take_me_somewhere';
  /** Editorial one-line description ("Queued 3 tracks", "Charted a 10-stop path"). */
  summary: string;
  /** Tracks affected — used for the Undo replay. */
  tracks: CatalogTrack[];
  /** True once the user clicked Undo. */
  undone: boolean;
}

/**
 * SearchResultCard — when the DJ fires search_catalog, render the result set
 * as a small editorial card list inside the message. Tracks resolve to
 * CatalogTrack via the catalog hook so cover art is real, not a color block.
 */
export interface SearchResultCard {
  id: string;
  /** The query the DJ ran, shown as a kicker. */
  query: string;
  /** Resolved tracks (already joined to the catalog by the route). */
  tracks: CatalogTrack[];
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

/** The narrow content shape the model returns over SSE. */
export interface DJMessage {
  id: string;
  role: 'dj' | 'user';
  /** Streamed body text. May be empty while a placeholder is awaiting first chunk. */
  text: string;
  /** Epoch ms — used for mono timestamps in the gutter. */
  timestamp: number;
  /** True while SSE chunks are still arriving. Drives the pulse dot. */
  streaming?: boolean;
  /** Recommended tracks rendered as cover cards. */
  tracks?: CatalogTrack[];
  /** Follow-up steering chips ("more like this," "go weirder"). */
  chips?: string[];
  /** Queue-mutation footer (rewrite/add/play/path). */
  applied?: AppliedToolCall;
  /** Inline search-result card from the search_catalog tool. */
  search?: SearchResultCard;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface DJState {
  /** Ordered conversation history for the current session. */
  messages: DJMessage[];
  /** True from the moment the user hits send until the SSE `done` event. */
  isStreaming: boolean;
  /** Browser TTS toggle — when true, each DJ message auto-speaks. */
  voiceOn: boolean;
  /** Append a freshly constructed message (user utterance or DJ placeholder). */
  appendMessage: (msg: DJMessage) => void;
  /** Patch a message in-place by id (used during SSE streaming). */
  patchMessage: (id: string, patch: Partial<DJMessage>) => void;
  /** Mark an applied-tool footer as undone (visual only — playback rollback
   *  is performed by the route before calling this). */
  markUndone: (messageId: string) => void;
  setStreaming: (streaming: boolean) => void;
  setVoiceOn: (on: boolean) => void;
  /** Reset to the empty conversation state (e.g. when the user clears chat). */
  clear: () => void;
}

interface PersistedDJState {
  voiceOn: boolean;
}

export const useDJStore = create<DJState>()(
  persist(
    (set) => ({
      messages: [],
      isStreaming: false,
      voiceOn: false,

      appendMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

      patchMessage: (id, patch) =>
        set((state) => ({
          messages: state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      markUndone: (messageId) =>
        set((state) => ({
          messages: state.messages.map((m) =>
            m.id === messageId && m.applied ? { ...m, applied: { ...m.applied, undone: true } } : m,
          ),
        })),

      setStreaming: (streaming) => set({ isStreaming: streaming }),

      setVoiceOn: (on) => set({ voiceOn: on }),

      clear: () => set({ messages: [], isStreaming: false }),
    }),
    {
      name: 'halftone-dj',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state): PersistedDJState => ({
        voiceOn: state.voiceOn,
      }),
    },
  ),
);
