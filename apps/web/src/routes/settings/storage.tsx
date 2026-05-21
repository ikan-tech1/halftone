/**
 * Settings › Storage — /settings/storage
 *
 * HALFTONE_SPEC.md §4.10:
 * - "Storage used: X MB" headline (mono large)
 * - Stacked horizontal bar: saved tracks / local uploads / cache / cover art
 * - "Clear cache" with confirm
 * - "Clear all local uploads" DANGER paper-on-hot-coral with confirm
 * - IndexedDB quota display "Y% of available"
 */

import { Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionButton,
  ConfirmInline,
  ResetSection,
  SettingsPage,
  SettingsSection,
} from '../../components/settings/EditorialSettings';
import { estimateStorageUsage } from '../../db/idb';
import { useLibraryStore } from '../../stores/libraryStore';
import { useLocalFilesStore } from '../../stores/localFilesStore';
import { useUIStore } from '../../stores/uiStore';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function StorageSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);
  const userTracks = useLocalFilesStore((s) => s.userTracks);
  const clearCachedBlobs = useLocalFilesStore((s) => s.clearCachedBlobs);
  const clearAllLocalFiles = useLocalFilesStore((s) => s.clearAllLocalFiles);
  const likedIds = useLibraryStore((s) => s.likedIds);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);

  const [usage, setUsage] = useState<{ usageBytes: number; quotaBytes: number } | null>(null);
  const [clearCacheConfirm, setClearCacheConfirm] = useState(false);
  const [clearUploadsConfirm, setClearUploadsConfirm] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  const refreshUsage = useCallback(async () => {
    const est = await estimateStorageUsage();
    setUsage(est);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: we want the effect to re-fire when the user-track set changes (uploads/clears) so the bytes breakdown stays current
  useEffect(() => {
    void refreshUsage();
  }, [refreshUsage, userTracks]);

  // Compute approximate breakdown of what we know about. The browser only
  // reports total IDB use, so we estimate the slices from user-known data.
  const localBytes = userTracks.reduce((sum, t) => sum + t.sizeBytes, 0);
  // Heuristic: ~6kB per liked track row + history row + cover-art entry. Not
  // exact, but lets users see the relative weight of each slice.
  const savedTracksBytes = likedIds.size * 6 * 1024;
  const historyBytes = recentlyPlayed.length * 4 * 1024;
  const coversBytes = (likedIds.size + recentlyPlayed.length) * 80 * 1024;
  const knownBytes = localBytes + savedTracksBytes + historyBytes + coversBytes;
  const cacheBytes = usage ? Math.max(0, usage.usageBytes - knownBytes) : 0;

  const total = (usage?.usageBytes ?? 0) || knownBytes;
  const usedPercent = usage ? Math.min(100, (usage.usageBytes / usage.quotaBytes) * 100) : 0;

  const onClearCache = useCallback(async () => {
    setBusy(true);
    try {
      await clearCachedBlobs();
      await refreshUsage();
      setClearCacheConfirm(false);
      pushToast({ message: 'Cache cleared', tone: 'info' });
    } finally {
      setBusy(false);
    }
  }, [clearCachedBlobs, pushToast, refreshUsage]);

  const onClearUploads = useCallback(async () => {
    setBusy(true);
    try {
      await clearAllLocalFiles();
      await refreshUsage();
      setClearUploadsConfirm(false);
      pushToast({ message: 'Local uploads deleted', tone: 'info' });
    } finally {
      setBusy(false);
    }
  }, [clearAllLocalFiles, pushToast, refreshUsage]);

  const handleReset = useCallback(async () => {
    setBusy(true);
    try {
      await clearCachedBlobs();
      await clearAllLocalFiles();
      await refreshUsage();
      setResetConfirm(false);
      pushToast({ message: 'Storage reset', tone: 'info' });
    } finally {
      setBusy(false);
    }
  }, [clearAllLocalFiles, clearCachedBlobs, pushToast, refreshUsage]);

  return (
    <SettingsPage
      section="Storage"
      title="Storage"
      intro="Halftone keeps every plays, like, and uploaded file on this device. Here's what it weighs."
    >
      {/* Total used — magazine-scale headline */}
      <SettingsSection kicker="Used" title="What's on disk">
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 'clamp(36px, 6vw, 64px)',
              lineHeight: 1,
              letterSpacing: '-0.02em',
              color: 'var(--ht-text)',
            }}
            aria-live="polite"
          >
            {formatBytes(total)}
          </p>
          {usage && (
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 11,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              of {formatBytes(usage.quotaBytes)} available ({usedPercent.toFixed(1)}%)
            </p>
          )}
        </div>

        {/* Stacked bar */}
        <StackedBar
          slices={[
            {
              id: 'saved',
              label: 'Saved tracks',
              bytes: savedTracksBytes,
              color: 'var(--ht-risograph-orange)',
            },
            {
              id: 'uploads',
              label: 'Local uploads',
              bytes: localBytes,
              color: 'var(--ht-cobalt)',
            },
            { id: 'cache', label: 'Cache', bytes: cacheBytes, color: 'var(--ht-ochre)' },
            { id: 'covers', label: 'Cover art', bytes: coversBytes, color: 'var(--ht-acid-lime)' },
          ]}
        />
      </SettingsSection>

      {/* Local uploads detail */}
      <SettingsSection
        kicker="Local uploads"
        title="Files you brought in"
        description="Tracks dragged into Halftone live entirely in your browser. Deleting them frees the most space."
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 16,
            padding: '14px 0',
            borderBottom: '1px solid var(--ht-rule)',
          }}
        >
          <div>
            <p
              style={{
                margin: 0,
                fontFamily: 'var(--ht-font-body)',
                fontSize: 16,
                color: 'var(--ht-text)',
                fontWeight: 500,
              }}
            >
              {userTracks.length} {userTracks.length === 1 ? 'track' : 'tracks'} on this device
            </p>
            <p
              style={{
                margin: 0,
                marginTop: 4,
                fontFamily: 'var(--ht-font-mono)',
                fontSize: 10,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'var(--ht-text-muted)',
              }}
            >
              Imported via the upload zone
            </p>
          </div>
          <span
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 17,
              color: 'var(--ht-text)',
            }}
          >
            {formatBytes(localBytes)}
          </span>
        </div>

        {userTracks.length > 0 && (
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
            }}
          >
            {userTracks
              .slice()
              .sort((a, b) => b.sizeBytes - a.sizeBytes)
              .slice(0, 10)
              .map((track) => (
                <li
                  key={track.id}
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 0',
                    borderBottom: '1px solid var(--ht-rule)',
                  }}
                >
                  <span
                    style={{
                      flex: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontFamily: 'var(--ht-font-body)',
                      fontSize: 14,
                      color: 'var(--ht-text)',
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{track.title}</span>
                    {track.artist && (
                      <span
                        style={{
                          color: 'var(--ht-text-muted)',
                          marginLeft: 8,
                          fontFamily: 'var(--ht-font-mono)',
                          fontSize: 11,
                        }}
                      >
                        {track.artist}
                      </span>
                    )}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--ht-font-mono)',
                      fontSize: 12,
                      color: 'var(--ht-text-muted)',
                    }}
                  >
                    {formatBytes(track.sizeBytes)}
                  </span>
                </li>
              ))}
            {userTracks.length > 10 && (
              <li
                style={{
                  padding: '10px 0',
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-text-muted)',
                }}
              >
                + {userTracks.length - 10} more not shown
              </li>
            )}
          </ul>
        )}
      </SettingsSection>

      {/* Actions */}
      <SettingsSection
        kicker="Actions"
        title="What to free"
        description="Cache rebuilds itself. Local uploads do not — once gone, you'll need to re-import the files."
      >
        {clearCacheConfirm ? (
          <ConfirmInline
            question="Clear cached audio data?"
            hint="Track metadata and covers stay. You'll need to re-buffer streams next time you play them."
            confirmLabel="Clear cache"
            onConfirm={onClearCache}
            onCancel={() => setClearCacheConfirm(false)}
            busy={busy}
          />
        ) : (
          <ActionButton variant="ghost" onClick={() => setClearCacheConfirm(true)}>
            Clear cache
          </ActionButton>
        )}

        {clearUploadsConfirm ? (
          <ConfirmInline
            question={`Delete all ${userTracks.length} local uploads?`}
            hint="This removes both the file blobs and their metadata. There is no undo."
            confirmLabel="Delete uploads"
            onConfirm={onClearUploads}
            onCancel={() => setClearUploadsConfirm(false)}
            busy={busy}
            danger
          />
        ) : (
          <ActionButton
            variant="danger"
            disabled={userTracks.length === 0}
            onClick={() => setClearUploadsConfirm(true)}
            icon={<Trash2 size={14} aria-hidden="true" />}
          >
            Clear all local uploads
          </ActionButton>
        )}
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset storage — clear cache and uploads?"
            hint="Both slices are wiped. Saved tracks and history stay intact."
            confirmLabel="Reset storage"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            busy={busy}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset storage" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

interface Slice {
  id: string;
  label: string;
  bytes: number;
  color: string;
}

function StackedBar({ slices }: { slices: Slice[] }) {
  const totalBytes = slices.reduce((sum, s) => sum + s.bytes, 0) || 1;
  return (
    <div style={{ marginTop: 14 }}>
      <div
        role="img"
        aria-label="Storage breakdown"
        style={{
          width: '100%',
          height: 26,
          background: 'var(--ht-surface-sunk)',
          border: '1px solid var(--ht-rule)',
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {slices.map((slice, idx) => {
          const pct = (slice.bytes / totalBytes) * 100;
          if (pct <= 0) return null;
          return (
            <div
              key={slice.id}
              aria-hidden="true"
              style={{
                width: `${pct}%`,
                height: '100%',
                background: slice.color,
                borderRight: idx < slices.length - 1 ? '1px solid var(--ht-surface)' : 'none',
                transition: 'width var(--ht-dur-standard) var(--ht-ease-poster)',
              }}
            />
          );
        })}
      </div>
      <ul
        style={{
          listStyle: 'none',
          padding: 0,
          margin: '14px 0 0',
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
        }}
      >
        {slices.map((slice) => (
          <li
            key={slice.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 12,
                height: 12,
                background: slice.color,
                flexShrink: 0,
              }}
            />
            <div style={{ minWidth: 0 }}>
              <p
                style={{
                  margin: 0,
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-text-muted)',
                }}
              >
                {slice.label}
              </p>
              <p
                style={{
                  margin: 0,
                  marginTop: 2,
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 14,
                  color: 'var(--ht-text)',
                }}
              >
                {formatBytes(slice.bytes)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
