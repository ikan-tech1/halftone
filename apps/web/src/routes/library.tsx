/**
 * Library route (Wave B3 — HALFTONE_SPEC.md §4.5).
 *
 * URL-driven tabs: /library defaults to playlists; /library/:tab opens the
 * named section. The page itself is a magazine: hero title in italic display
 * + machine sub-caption, then a horizontal pill row, then the active tab's
 * composition (different layout per tab — never a generic list).
 *
 * QA-Wave-B polish (2026-05): the trailing top-right "+" floating disc was
 * removed — it visually conflicted with the canvas picker chip in the global
 * top nav (both lived in the same upper-right quadrant). The inline
 * "+ New playlist" pill inside `PlaylistsTab` is the single, properly-styled
 * affordance for creating playlists now.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { type ReactNode, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlbumsTab } from '../components/library/AlbumsTab';
import { ArtistsTab } from '../components/library/ArtistsTab';
import { LIBRARY_TABS, LibraryHeader, type LibraryTab } from '../components/library/LibraryHeader';
import { LikedTab } from '../components/library/LikedTab';
import { LocalFilesTab } from '../components/library/LocalFilesTab';
import { PlaylistsTab } from '../components/library/PlaylistsTab';
import { RecentTab } from '../components/library/RecentTab';
import { useLibraryStore } from '../stores/libraryStore';
import { useLocalFilesStore } from '../stores/localFilesStore';

const VALID_TABS = LIBRARY_TABS.map((t) => t.id);

const TAB_ALIASES: Record<string, LibraryTab> = {
  history: 'recent',
  uploads: 'local',
  files: 'local',
  likes: 'liked',
  saved: 'liked',
};

function resolveTab(input: string | undefined): LibraryTab {
  if (!input) return 'playlists';
  const alias = TAB_ALIASES[input];
  if (alias) return alias;
  if ((VALID_TABS as string[]).includes(input)) return input as LibraryTab;
  return 'playlists';
}

export default function LibraryRoute(): ReactNode {
  const params = useParams<{ tab?: string }>();
  const navigate = useNavigate();
  const urlTab = resolveTab(params.tab);
  const [activeTab, setActiveTab] = useState<LibraryTab>(urlTab);
  const [showCreateSheet, setShowCreateSheet] = useState(false);

  // Keep tab state in sync with URL (back/forward navigation).
  useEffect(() => {
    setActiveTab(urlTab);
  }, [urlTab]);

  function handleTabChange(tab: LibraryTab): void {
    setActiveTab(tab);
    if (tab === 'playlists') navigate('/library');
    else navigate(`/library/${tab}`);
  }

  // Counts for the sub-mono caption.
  const htPlaylists = useLibraryStore((s) => s.htPlaylists);
  const tracksCache = useLibraryStore((s) => s.tracksCache);
  const likedIds = useLibraryStore((s) => s.likedIds);
  const userTracks = useLocalFilesStore((s) => s.userTracks);

  // Total tracks reflects everything the user has in their device — saved
  // catalog tracks + locally-imported files + liked tracks that may not be
  // in the cache yet. Use a Set to de-duplicate.
  const knownIds = new Set<string>();
  for (const id of tracksCache.keys()) knownIds.add(id);
  for (const id of likedIds) knownIds.add(id);
  for (const t of userTracks) knownIds.add(t.id);
  const trackCount = knownIds.size;

  return (
    <div className="flex-1 min-h-0 overflow-y-auto" style={{ background: 'var(--ht-surface)' }}>
      <LibraryHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        trackCount={trackCount}
        playlistCount={htPlaylists.length}
      />

      <main className="pt-8 sm:pt-10">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1.04, 0.32, 1.02] }}
          >
            {activeTab === 'playlists' && (
              <PlaylistsTab
                showCreateSheet={showCreateSheet}
                onOpenCreate={() => setShowCreateSheet(true)}
                onCloseCreate={() => setShowCreateSheet(false)}
              />
            )}
            {activeTab === 'albums' && <AlbumsTab />}
            {activeTab === 'artists' && <ArtistsTab />}
            {activeTab === 'liked' && <LikedTab />}
            {activeTab === 'recent' && <RecentTab />}
            {activeTab === 'local' && <LocalFilesTab />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
