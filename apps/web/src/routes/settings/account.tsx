/**
 * Settings › Account — /settings/account
 * Profile, plan details, import/export listening history.
 */

import { motion } from 'framer-motion';
import { Download, LogOut, Upload, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';

const MOCK_ACCOUNT = {
  name: 'Eashan Gupta',
  email: 'eashan.g1998@gmail.com',
  plan: 'Halftone Free',
  memberSince: 'January 2025',
  tracksPlayed: 2847,
  hoursListened: 312,
};

export default function AccountSettingsRoute() {
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const likedIds = useLibraryStore((s) => s.likedIds);

  function handleExport() {
    const data = {
      exportedAt: new Date().toISOString(),
      recentlyPlayed,
      likedIds: Array.from(likedIds),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halftone-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      message: 'History exported',
      description: 'Saved to your Downloads folder',
      tone: 'success',
    });
  }

  function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = () => {
      pushToast({
        message: 'Import received',
        description: 'History import coming in Phase 2',
        tone: 'info',
      });
    };
    input.click();
  }

  function handleSignOut() {
    pushToast({
      message: 'Signed out',
      description: 'Your local data remains on this device',
      tone: 'info',
    });
    navigate('/');
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-xl">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <h2
          className="font-bold text-[var(--text-primary)] mb-1"
          style={{ fontFamily: 'var(--font-body)', fontSize: '20px', letterSpacing: '-0.02em' }}
        >
          Account
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Manage your profile and listening data.
        </p>

        {/* Profile card */}
        <div
          className="flex items-center gap-4 p-4 mb-6"
          style={{ border: '1px solid var(--border)' }}
        >
          <div
            className="w-14 h-14 flex items-center justify-center flex-shrink-0"
            style={{ background: 'var(--ink)' }}
            aria-hidden="true"
          >
            <User size={22} color="var(--paper)" />
          </div>
          <div className="flex-1 min-w-0">
            <p
              className="font-bold text-[var(--text-primary)] truncate"
              style={{ fontFamily: 'var(--font-body)', fontSize: '16px', letterSpacing: '-0.01em' }}
            >
              {MOCK_ACCOUNT.name}
            </p>
            <p
              className="text-[var(--text-tertiary)] truncate"
              style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}
            >
              {MOCK_ACCOUNT.email}
            </p>
            <p
              className="mt-1.5 inline-flex px-2 py-0.5"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                background: 'var(--border)',
                color: 'var(--text-secondary)',
                letterSpacing: '0.04em',
              }}
            >
              {MOCK_ACCOUNT.plan}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              pushToast({
                message: 'Edit profile',
                description: 'Profile editing coming soon',
                tone: 'info',
              })
            }
            className="flex-shrink-0 px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '12px',
              border: '1px solid var(--border-strong)',
            }}
            aria-label="Edit profile"
          >
            Edit
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-0 mb-6" style={{ border: '1px solid var(--border)' }}>
          {[
            { label: 'Member since', value: MOCK_ACCOUNT.memberSince },
            { label: 'Tracks played', value: MOCK_ACCOUNT.tracksPlayed.toLocaleString() },
            { label: 'Hours listened', value: `${MOCK_ACCOUNT.hoursListened}h` },
          ].map((stat, i) => (
            <div
              key={stat.label}
              className="p-3 text-center"
              style={{ borderRight: i < 2 ? '1px solid var(--border)' : 'none' }}
            >
              <p
                className="font-bold text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '14px' }}
              >
                {stat.value}
              </p>
              <p
                className="text-[var(--text-tertiary)] mt-0.5"
                style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '0.04em' }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Data actions */}
        <section aria-label="Data management">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Listening Data
          </h3>

          <button
            type="button"
            onClick={handleExport}
            className="w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors"
            style={{ borderBottom: '1px solid var(--border)' }}
            aria-label="Export listening history as JSON"
          >
            <Download
              size={15}
              className="text-[var(--text-secondary)] flex-shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 text-left">
              <p
                className="font-medium text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Export history
              </p>
              <p
                className="text-[var(--text-tertiary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
              >
                Download your listening history as JSON
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleImport}
            className="w-full flex items-center gap-3 py-3 hover:bg-[var(--bg-inset)] transition-colors"
            style={{ borderBottom: '1px solid var(--border)' }}
            aria-label="Import listening history"
          >
            <Upload
              size={15}
              className="text-[var(--text-secondary)] flex-shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 text-left">
              <p
                className="font-medium text-[var(--text-primary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
              >
                Import history
              </p>
              <p
                className="text-[var(--text-tertiary)]"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
              >
                Restore from a previous export or scrobble import
              </p>
            </div>
          </button>
        </section>

        {/* Danger zone */}
        <section aria-label="Sign out" className="mt-8">
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 px-4 py-2.5 text-[#dc2626] hover:bg-[var(--bg-inset)] transition-colors"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              fontWeight: 500,
              border: '1px solid #dc2626',
            }}
            aria-label="Sign out of Halftone"
          >
            <LogOut size={14} aria-hidden="true" />
            Sign out
          </button>
        </section>
      </motion.div>
    </div>
  );
}
