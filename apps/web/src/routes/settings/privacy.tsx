/**
 * Settings › Privacy — /settings/privacy
 * Analytics opt-out, history retention, data deletion.
 */

import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { useState } from 'react';

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = `priv-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <label
          htmlFor={id}
          className="block font-medium text-[var(--text-primary)] cursor-pointer"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {label}
        </label>
        {description && (
          <p
            className="text-[var(--text-tertiary)] mt-0.5"
            style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
          >
            {description}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex-shrink-0 relative w-10 h-5 transition-colors"
        style={{ background: checked ? 'var(--ink)' : 'var(--border-strong)' }}
        aria-label={label}
      >
        <span
          className="absolute top-0.5 h-4 w-4 transition-transform"
          style={{
            background: 'var(--paper)',
            transform: checked ? 'translateX(20px)' : 'translateX(2px)',
          }}
        />
      </button>
    </div>
  );
}

const RETENTION_OPTIONS = [
  { id: '30d', label: '30 days' },
  { id: '90d', label: '90 days' },
  { id: '1y', label: '1 year' },
  { id: 'forever', label: 'Keep forever' },
];

export default function PrivacySettingsRoute() {
  const [analytics, setAnalytics] = useState(false);
  const [crashReports, setCrashReports] = useState(true);
  const [personalizedAds, setPersonalizedAds] = useState(false);
  const [shareWithArtists, setShareWithArtists] = useState(false);
  const [retention, setRetention] = useState('forever');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
            Privacy
          </h2>
          <Shield size={16} className="text-[var(--text-tertiary)]" aria-hidden="true" />
        </div>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Your listening data stays on your device. We don't sell it.
        </p>

        {/* Privacy pledge */}
        <div
          className="flex items-start gap-3 p-4 mb-6"
          style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
        >
          <Shield
            size={14}
            className="flex-shrink-0 mt-0.5 text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <p
            className="text-[var(--text-secondary)]"
            style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.6' }}
          >
            Halftone stores your listening history locally and uses it only to power the AI DJ and
            recommendations. We never sell or share your data with advertisers.
          </p>
        </div>

        {/* Data collection */}
        <section aria-label="Data collection" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-1"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Data Collection
          </h3>

          <ToggleRow
            label="Usage analytics"
            description="Anonymous feature usage data to help us improve the app"
            checked={analytics}
            onChange={setAnalytics}
          />

          <ToggleRow
            label="Crash reports"
            description="Automatic crash logs (no personal data included)"
            checked={crashReports}
            onChange={setCrashReports}
          />

          <ToggleRow
            label="Personalized recommendations"
            description="Share aggregated listening trends with recommendation engine"
            checked={personalizedAds}
            onChange={setPersonalizedAds}
          />

          <ToggleRow
            label="Share play counts with artists"
            description="Help artists understand who's listening (anonymized)"
            checked={shareWithArtists}
            onChange={setShareWithArtists}
          />
        </section>

        {/* History retention */}
        <section aria-label="History retention" className="mb-8">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            History Retention
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {RETENTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRetention(opt.id)}
                className="py-2.5 px-3 text-left transition-colors"
                style={{
                  border: `1px solid ${retention === opt.id ? 'var(--ink)' : 'var(--border)'}`,
                  background: retention === opt.id ? 'var(--ink)' : 'transparent',
                  color: retention === opt.id ? 'var(--paper)' : 'var(--text-primary)',
                }}
                aria-pressed={retention === opt.id}
              >
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500 }}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Delete data */}
        <section aria-label="Delete data">
          <h3
            className="font-semibold text-[var(--text-secondary)] mb-3"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            Delete Data
          </h3>

          {showDeleteConfirm ? (
            <div
              className="p-4"
              style={{ background: 'var(--bg-inset)', border: '1px solid #dc2626' }}
            >
              <p
                className="font-medium text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
              >
                Delete all listening history?
              </p>
              <p
                className="text-[var(--text-secondary)] mb-3"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
              >
                This will permanently erase your play history, taste vector, and saved data. This
                action cannot be undone.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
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
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-2 font-semibold text-white"
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '12px',
                    background: '#dc2626',
                  }}
                  aria-label="Confirm delete all data"
                >
                  Delete everything
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2.5 text-[#dc2626] hover:bg-[var(--bg-inset)] transition-colors"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '13px',
                fontWeight: 500,
                border: '1px solid #dc2626',
              }}
            >
              Delete all listening data
            </button>
          )}
        </section>
      </motion.div>
    </div>
  );
}
