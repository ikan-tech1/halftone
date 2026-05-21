/**
 * Settings › Notifications — /settings/notifications
 *
 * HALFTONE_SPEC.md §4.10:
 * - Browser notifications toggle + "Test notification" button
 * - Daily mix ready toggle
 * - New from artists you follow toggle
 * - Concert near you toggle
 * - Quiet hours (time range pickers)
 */

import { Bell, BellOff } from 'lucide-react';
import { useCallback, useEffect, useId, useState } from 'react';
import {
  ActionButton,
  ConfirmInline,
  ResetSection,
  SettingsPage,
  SettingsSection,
  Toggle,
} from '../../components/settings/EditorialSettings';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  daily: 'halftone:notif:daily-mix',
  followed: 'halftone:notif:followed',
  concerts: 'halftone:notif:concerts',
  quietFrom: 'halftone:notif:quiet-from',
  quietTo: 'halftone:notif:quiet-to',
  quietOn: 'halftone:notif:quiet-on',
};

function readLS(key: string, fallback: string): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

type PermissionState = 'default' | 'granted' | 'denied' | 'unsupported';

function readPermission(): PermissionState {
  if (typeof Notification === 'undefined') return 'unsupported';
  return Notification.permission as PermissionState;
}

export default function NotificationsSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);

  const [permission, setPermission] = useState<PermissionState>(() => readPermission());
  const [dailyMix, setDailyMix] = useState<boolean>(
    () => readLS(STORAGE_KEYS.daily, 'true') === 'true',
  );
  const [followed, setFollowed] = useState<boolean>(
    () => readLS(STORAGE_KEYS.followed, 'true') === 'true',
  );
  const [concerts, setConcerts] = useState<boolean>(
    () => readLS(STORAGE_KEYS.concerts, 'false') === 'true',
  );
  const [quietOn, setQuietOn] = useState<boolean>(
    () => readLS(STORAGE_KEYS.quietOn, 'false') === 'true',
  );
  const [quietFrom, setQuietFrom] = useState<string>(() => readLS(STORAGE_KEYS.quietFrom, '22:00'));
  const [quietTo, setQuietTo] = useState<string>(() => readLS(STORAGE_KEYS.quietTo, '07:00'));
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => writeLS(STORAGE_KEYS.daily, dailyMix ? 'true' : 'false'), [dailyMix]);
  useEffect(() => writeLS(STORAGE_KEYS.followed, followed ? 'true' : 'false'), [followed]);
  useEffect(() => writeLS(STORAGE_KEYS.concerts, concerts ? 'true' : 'false'), [concerts]);
  useEffect(() => writeLS(STORAGE_KEYS.quietOn, quietOn ? 'true' : 'false'), [quietOn]);
  useEffect(() => writeLS(STORAGE_KEYS.quietFrom, quietFrom), [quietFrom]);
  useEffect(() => writeLS(STORAGE_KEYS.quietTo, quietTo), [quietTo]);

  const requestPermission = useCallback(async () => {
    if (permission === 'unsupported') return;
    const result = await Notification.requestPermission();
    setPermission(result as PermissionState);
  }, [permission]);

  const sendTest = useCallback(() => {
    if (permission !== 'granted') return;
    new Notification('Halftone', {
      body: 'Press play whenever. The DJ is queued up.',
      icon: '/icon-192.png',
      silent: false,
    });
  }, [permission]);

  const handleReset = useCallback(() => {
    setDailyMix(true);
    setFollowed(true);
    setConcerts(false);
    setQuietOn(false);
    setQuietFrom('22:00');
    setQuietTo('07:00');
    setResetConfirm(false);
    pushToast({ message: 'Notifications reset', tone: 'info' });
  }, [pushToast]);

  return (
    <SettingsPage
      section="Notifications"
      title="Notifications"
      intro="Halftone tells you when something matters — and stays quiet the rest of the time. Pick what counts."
    >
      {/* Permission */}
      <SettingsSection
        kicker="Permission"
        title="Let Halftone speak through the OS"
        description="Browser notifications need OS-level consent. Halftone never sends marketing — only the four channels below."
      >
        <PermissionRow permission={permission} onRequest={requestPermission} onTest={sendTest} />
      </SettingsSection>

      {/* Channels */}
      <SettingsSection
        kicker="Channels"
        title="What you want to know about"
        description="Each toggle controls one channel. Halftone respects Do Not Disturb and your system focus modes."
      >
        <Toggle
          label="Daily mix ready"
          whatThisDoes="When today's Halftone is refreshed and ready"
          checked={dailyMix}
          onChange={setDailyMix}
        />
        <Toggle
          label="New from artists you follow"
          whatThisDoes="When a followed artist releases something within seven days"
          checked={followed}
          onChange={setFollowed}
        />
        <Toggle
          label="Concert near you"
          whatThisDoes="When a tour announcement matches an artist in your library and your radius"
          checked={concerts}
          onChange={setConcerts}
        />
      </SettingsSection>

      {/* Quiet hours */}
      <SettingsSection
        kicker="Quiet hours"
        title="Halftone goes mute"
        description="Pick a nightly window where notifications are suppressed. Anything that fires inside the window gets shown at the end of it."
      >
        <Toggle
          label="Quiet hours"
          whatThisDoes="Suppress notifications during the chosen window"
          checked={quietOn}
          onChange={setQuietOn}
        />
        {quietOn && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 18,
              paddingTop: 6,
            }}
          >
            <TimeField label="From" value={quietFrom} onChange={setQuietFrom} />
            <TimeField label="To" value={quietTo} onChange={setQuietTo} />
          </div>
        )}
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset notification settings?"
            hint="Channels and quiet hours return to defaults. OS permission is not changed."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset notifications" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

function PermissionRow({
  permission,
  onRequest,
  onTest,
}: {
  permission: PermissionState;
  onRequest: () => void;
  onTest: () => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '14px 0',
        borderBottom: '1px solid var(--ht-rule)',
        flexWrap: 'wrap',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 40,
          height: 40,
          background: permission === 'granted' ? 'var(--ht-acid-lime)' : 'var(--ht-surface-sunk)',
          color: 'var(--ht-ink)',
          border: '1px solid var(--ht-rule)',
          flexShrink: 0,
        }}
      >
        {permission === 'granted' ? <Bell size={18} /> : <BellOff size={18} />}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            margin: 0,
            fontFamily: 'var(--ht-font-body)',
            fontSize: 16,
            color: 'var(--ht-text)',
            fontWeight: 500,
          }}
        >
          {permission === 'granted'
            ? 'Notifications enabled'
            : permission === 'denied'
              ? 'Notifications blocked'
              : permission === 'unsupported'
                ? 'Notifications unsupported'
                : 'Notifications not yet allowed'}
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
          {permission === 'granted'
            ? 'Halftone may send OS notifications'
            : permission === 'denied'
              ? 'Re-enable in your browser settings'
              : permission === 'unsupported'
                ? 'Not available in this browser'
                : 'Click allow to grant the OS permission'}
        </p>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {permission === 'granted' ? (
          <ActionButton
            variant="ghost"
            onClick={onTest}
            icon={<Bell size={14} aria-hidden="true" />}
          >
            Test notification
          </ActionButton>
        ) : permission === 'default' ? (
          <ActionButton
            variant="ink"
            onClick={onRequest}
            icon={<Bell size={14} aria-hidden="true" />}
          >
            Allow
          </ActionButton>
        ) : null}
      </div>
    </div>
  );
}

function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
}) {
  const id = useId();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label
        htmlFor={id}
        style={{
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 10,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--ht-text-muted)',
        }}
      >
        {label}
      </label>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Quiet hours ${label.toLowerCase()}`}
        style={{
          padding: '12px 14px',
          background: 'transparent',
          border: '1.5px solid var(--ht-rule-strong)',
          color: 'var(--ht-text)',
          fontFamily: 'var(--ht-font-mono)',
          fontSize: 16,
          outline: 'none',
          transition: 'border-color var(--ht-dur-micro) var(--ht-ease-poster)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-text)';
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
        }}
      />
    </div>
  );
}
