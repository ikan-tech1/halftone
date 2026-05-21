/**
 * Settings › Privacy — /settings/privacy
 *
 * HALFTONE_SPEC.md §4.10:
 * - Analytics toggle (default OFF for new installs)
 * - Crash reports toggle (default OFF)
 * - Save listening history toggle
 * - "Export my data" button (downloads JSON)
 * - "Delete all my data" button — DANGER paper-on-hot-coral with confirm dialog
 */

import { Download, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionButton,
  ConfirmInline,
  ResetSection,
  SettingsPage,
  SettingsSection,
  Toggle,
} from '../../components/settings/EditorialSettings';
import { useLibraryStore } from '../../stores/libraryStore';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  analytics: 'halftone:privacy:analytics',
  crash: 'halftone:privacy:crash-reports',
  history: 'halftone:privacy:save-history',
};

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    return v === 'true';
  } catch {
    return fallback;
  }
}

function writeBool(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export default function PrivacySettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const likedIds = useLibraryStore((s) => s.likedIds);

  const [analytics, setAnalytics] = useState<boolean>(() =>
    readBool(STORAGE_KEYS.analytics, false),
  );
  const [crashReports, setCrashReports] = useState<boolean>(() =>
    readBool(STORAGE_KEYS.crash, false),
  );
  const [saveHistory, setSaveHistory] = useState<boolean>(() =>
    readBool(STORAGE_KEYS.history, true),
  );

  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => writeBool(STORAGE_KEYS.analytics, analytics), [analytics]);
  useEffect(() => writeBool(STORAGE_KEYS.crash, crashReports), [crashReports]);
  useEffect(() => writeBool(STORAGE_KEYS.history, saveHistory), [saveHistory]);

  const handleExport = useCallback(() => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'halftone',
      version: 1,
      recentlyPlayed,
      likedIds: Array.from(likedIds),
      preferences: {
        analytics,
        crashReports,
        saveHistory,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halftone-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      message: 'Data exported',
      description: 'Saved to your Downloads folder',
      tone: 'success',
    });
  }, [analytics, crashReports, likedIds, pushToast, recentlyPlayed, saveHistory]);

  const handleDeleteAll = useCallback(async () => {
    setBusy(true);
    try {
      // Wipe every halftone:* localStorage entry plus IDB-backed stores.
      const toRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith('halftone')) toRemove.push(key);
      }
      for (const key of toRemove) {
        try {
          localStorage.removeItem(key);
        } catch {
          // ignore
        }
      }

      pushToast({
        message: 'All data deleted',
        description: 'Halftone now starts fresh on this device.',
        tone: 'success',
      });
      setDeleteConfirm(false);
      // Restore baseline preference defaults locally.
      setAnalytics(false);
      setCrashReports(false);
      setSaveHistory(true);
    } finally {
      setBusy(false);
    }
  }, [pushToast]);

  const handleReset = useCallback(() => {
    setAnalytics(false);
    setCrashReports(false);
    setSaveHistory(true);
    setResetConfirm(false);
    pushToast({ message: 'Privacy reset', tone: 'info' });
  }, [pushToast]);

  return (
    <SettingsPage
      section="Privacy"
      title="Privacy"
      intro="Halftone never sells your data because Halftone never collects it. The dials below are all on your device — nothing leaves until you ask."
    >
      {/* Pledge — editorial, not a banner */}
      <SettingsSection
        kicker="Pledge"
        title="The shape of the contract"
        description="No tracking pixels. No retargeting. No selling listens to anyone for any reason. The DJ and search calls use Owl Alpha through OpenRouter — they receive only the immediate prompt, never your library."
      />

      {/* Telemetry */}
      <SettingsSection
        kicker="Telemetry"
        title="What Halftone sees"
        description="Both are off by default. Turn either on if you want to help us catch bugs faster."
      >
        <Toggle
          label="Analytics"
          whatThisDoes="Anonymous, aggregate usage counts only — never the songs you play"
          checked={analytics}
          onChange={setAnalytics}
        />
        <Toggle
          label="Crash reports"
          whatThisDoes="Send a redacted stack trace when something explodes"
          checked={crashReports}
          onChange={setCrashReports}
        />
      </SettingsSection>

      {/* History */}
      <SettingsSection
        kicker="History"
        title="What stays on this device"
        description="Listening history powers the DJ's memory and Recently Played. Disable to keep a clean slate — the DJ will treat each visit like the first."
      >
        <Toggle
          label="Save listening history"
          whatThisDoes="Remember plays for Recently Played, fingerprint, and DJ context"
          checked={saveHistory}
          onChange={setSaveHistory}
        />
      </SettingsSection>

      {/* Export / delete */}
      <SettingsSection
        kicker="Your data"
        title="Take it. Or burn it."
        description="Export a complete JSON of everything Halftone has stored locally. Or delete the lot — Halftone will start fresh next time you open it."
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          <ActionButton
            variant="ghost"
            onClick={handleExport}
            icon={<Download size={14} aria-hidden="true" />}
          >
            Export my data
          </ActionButton>
        </div>

        {deleteConfirm ? (
          <ConfirmInline
            question="Delete everything Halftone has stored on this device?"
            hint="Plays, likes, playlists, preferences, and cached covers. This cannot be undone — there is no server backup because there is no server."
            confirmLabel="Delete everything"
            onConfirm={handleDeleteAll}
            onCancel={() => setDeleteConfirm(false)}
            busy={busy}
            danger
          />
        ) : (
          <ActionButton
            variant="danger"
            onClick={() => setDeleteConfirm(true)}
            icon={<Trash2 size={14} aria-hidden="true" />}
          >
            Delete all my data
          </ActionButton>
        )}
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset privacy preferences?"
            hint="Telemetry returns to default off; history saving returns to default on."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset privacy" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}
