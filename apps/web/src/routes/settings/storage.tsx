/**
 * Settings › Storage — /settings/storage
 * Shows local storage usage breakdown and controls for clearing local audio files.
 */

import { motion } from 'framer-motion';
import { HardDrive, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { estimateStorageUsage } from '../../db/idb';
import { useLocalFilesStore } from '../../stores/localFilesStore';
import { useUIStore } from '../../stores/uiStore';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export default function StorageSettingsRoute() {
  const [usage, setUsage] = useState<{ usageBytes: number; quotaBytes: number } | null>(null);
  const [showClearBlobsConfirm, setShowClearBlobsConfirm] = useState(false);
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  const userTracks = useLocalFilesStore((s) => s.userTracks);
  const clearCachedBlobs = useLocalFilesStore((s) => s.clearCachedBlobs);
  const clearAllLocalFiles = useLocalFilesStore((s) => s.clearAllLocalFiles);
  const pushToast = useUIStore((s) => s.pushToast);

  // Refresh storage estimate
  const refreshUsage = useCallback(async () => {
    const est = await estimateStorageUsage();
    setUsage(est);
  }, []);

  useEffect(() => {
    void refreshUsage();
  }, [refreshUsage, userTracks.length]);

  const totalLocalBytes = userTracks.reduce((sum, t) => sum + t.sizeBytes, 0);
  const usedPercent = usage ? Math.min(100, (usage.usageBytes / usage.quotaBytes) * 100) : 0;

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div className="flex items-center gap-2 mb-1">
          <h2
            className="font-bold text-[var(--text-primary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '20px', letterSpacing: '-0.02em' }}
          >
            Storage
          </h2>
          <HardDrive size={16} className="text-[var(--text-tertiary)]" aria-hidden="true" />
        </div>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Local audio files are stored in your browser. Nothing leaves your device.
        </p>

        {/* Total usage */}
        {usage && (
          <section aria-label="Storage usage" className="mb-8">
            <h3
              className="font-semibold text-[var(--text-secondary)] mb-3"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              Browser Storage
            </h3>

            <div
              className="p-4 mb-4"
              style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-baseline justify-between mb-2">
                <span
                  className="text-[var(--text-primary)] font-semibold"
                  style={{ fontFamily: 'var(--font-body)', fontSize: '22px' }}
                >
                  {formatBytes(usage.usageBytes)}
                </span>
                <span className="ht-mono text-[var(--text-tertiary)]" style={{ fontSize: '11px' }}>
                  of {formatBytes(usage.quotaBytes)} available
                </span>
              </div>
              {/* Usage bar — visual only, sr-only label on the paragraph below */}
              <div
                className="w-full h-2"
                style={{ background: 'var(--border-strong)' }}
                aria-hidden="true"
              >
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${usedPercent}%`,
                    background: usedPercent > 80 ? '#dc2626' : 'var(--ink)',
                  }}
                />
              </div>
              <p
                className="ht-mono text-[var(--text-tertiary)] mt-1.5"
                style={{ fontSize: '10px' }}
              >
                {usedPercent.toFixed(1)}% used
              </p>
            </div>
          </section>
        )}

        {/* Local files breakdown */}
        <section aria-label="Local audio files" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Local Audio Files
          </h3>

          <div
            className="flex items-center justify-between py-3.5"
            style={{ borderBottom: '1px solid var(--border)' }}
          >
            <div>
              <p
                className="font-medium text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Imported files
              </p>
              <p
                className="text-[var(--text-tertiary)] mt-0.5"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
              >
                {userTracks.length} {userTracks.length === 1 ? 'track' : 'tracks'} ·{' '}
                {formatBytes(totalLocalBytes)}
              </p>
            </div>
          </div>

          {/* Per-track size breakdown — show top 10 */}
          {userTracks.length > 0 && (
            <div className="mt-2">
              {userTracks
                .slice()
                .sort((a, b) => b.sizeBytes - a.sizeBytes)
                .slice(0, 10)
                .map((track) => (
                  <div
                    key={track.id}
                    className="flex items-center justify-between py-2"
                    style={{ borderBottom: '1px solid var(--border)' }}
                  >
                    <p
                      className="text-[var(--text-primary)] truncate flex-1 mr-4"
                      style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
                    >
                      {track.title}
                      <span
                        className="text-[var(--text-tertiary)] ml-2"
                        style={{ fontSize: '12px' }}
                      >
                        {track.artist}
                      </span>
                    </p>
                    <span
                      className="ht-mono text-[var(--text-tertiary)] flex-shrink-0"
                      style={{ fontSize: '11px' }}
                    >
                      {formatBytes(track.sizeBytes)}
                    </span>
                  </div>
                ))}
              {userTracks.length > 10 && (
                <p
                  className="ht-mono text-[var(--text-tertiary)] py-2"
                  style={{ fontSize: '10px' }}
                >
                  + {userTracks.length - 10} more
                </p>
              )}
            </div>
          )}
        </section>

        {/* Actions */}
        <section aria-label="Storage actions" className="space-y-3">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Actions
          </h3>

          {/* Clear cached blobs */}
          {showClearBlobsConfirm ? (
            <div
              className="p-4"
              style={{ background: 'var(--bg-inset)', border: '1px solid var(--border-strong)' }}
            >
              <p
                className="font-medium text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
              >
                Clear cached audio data?
              </p>
              <p
                className="text-[var(--text-secondary)] mb-3"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
              >
                Track names and covers are kept. You'll need to re-import files to play them again.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowClearBlobsConfirm(false)}
                  className="px-3 py-2"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={async () => {
                    setIsClearing(true);
                    await clearCachedBlobs();
                    setIsClearing(false);
                    setShowClearBlobsConfirm(false);
                    await refreshUsage();
                    pushToast({ message: 'Cached audio cleared', tone: 'info' });
                  }}
                  className="px-3 py-2 font-semibold"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    background: 'var(--ink)',
                    color: 'var(--paper)',
                    opacity: isClearing ? 0.6 : 1,
                  }}
                >
                  {isClearing ? 'Clearing…' : 'Clear blobs'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowClearBlobsConfirm(true)}
              disabled={userTracks.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: 500,
                border: '1px solid var(--border-strong)',
                color: 'var(--text-primary)',
              }}
            >
              <HardDrive size={14} aria-hidden="true" />
              Clear cached blobs (keep metadata)
            </button>
          )}

          {/* Delete all local files */}
          {showDeleteAllConfirm ? (
            <div
              className="p-4 mt-3"
              style={{ background: 'var(--bg-inset)', border: '1px solid #dc2626' }}
            >
              <p
                className="font-medium text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
              >
                Delete all local files?
              </p>
              <p
                className="text-[var(--text-secondary)] mb-3"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
              >
                All {userTracks.length} imported {userTracks.length === 1 ? 'track' : 'tracks'} and
                their audio data will be permanently removed. This cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteAllConfirm(false)}
                  className="px-3 py-2"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    border: '1px solid var(--border-strong)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={async () => {
                    setIsClearing(true);
                    await clearAllLocalFiles();
                    setIsClearing(false);
                    setShowDeleteAllConfirm(false);
                    await refreshUsage();
                    pushToast({ message: 'All local files deleted', tone: 'info' });
                  }}
                  className="px-3 py-2 font-semibold text-white"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    background: '#dc2626',
                    opacity: isClearing ? 0.6 : 1,
                  }}
                  aria-label="Confirm delete all local files"
                >
                  {isClearing ? 'Deleting…' : 'Delete all files'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowDeleteAllConfirm(true)}
              disabled={userTracks.length === 0}
              className="flex items-center gap-2 px-4 py-2.5 text-[#dc2626] hover:bg-[var(--bg-inset)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: 500,
                border: '1px solid #dc2626',
              }}
            >
              <Trash2 size={14} aria-hidden="true" />
              Delete all local files
            </button>
          )}
        </section>
      </motion.div>
    </div>
  );
}
