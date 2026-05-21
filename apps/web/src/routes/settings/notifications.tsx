/**
 * Settings › Notifications — /settings/notifications
 * Desktop push, concert alerts, new release drops, weekly digest.
 */

import { motion } from 'framer-motion';
import { Bell, BellOff } from 'lucide-react';
import { useState } from 'react';

interface NotifSetting {
  id: string;
  label: string;
  description: string;
  defaultOn: boolean;
}

const NOTIF_SETTINGS: NotifSetting[] = [
  {
    id: 'now-playing',
    label: 'Now Playing',
    description: 'Show current track in system notification area',
    defaultOn: true,
  },
  {
    id: 'new-releases',
    label: 'New releases',
    description: 'When artists you follow drop something new',
    defaultOn: true,
  },
  {
    id: 'concerts',
    label: 'Concert alerts',
    description: 'Shows announced near you from artists in your library',
    defaultOn: false,
  },
  {
    id: 'weekly-digest',
    label: 'Weekly digest',
    description: 'Your listening highlights every Sunday',
    defaultOn: false,
  },
  {
    id: 'ai-dj',
    label: 'AI DJ sessions',
    description: 'When the DJ has a new mix ready for you',
    defaultOn: false,
  },
];

function NotifRow({ setting }: { setting: NotifSetting }) {
  const [enabled, setEnabled] = useState(setting.defaultOn);

  return (
    <div
      className="flex items-center justify-between py-3.5"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <div className="flex-1 min-w-0 pr-4">
        <p
          className="font-medium text-[var(--text-primary)]"
          style={{ fontFamily: 'var(--font-body)', fontSize: '14px' }}
        >
          {setting.label}
        </p>
        <p
          className="text-[var(--text-tertiary)] mt-0.5"
          style={{ fontFamily: 'var(--font-body)', fontSize: '12px' }}
        >
          {setting.description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => setEnabled(!enabled)}
        className="flex-shrink-0 relative w-10 h-5 transition-colors"
        style={{ background: enabled ? 'var(--ink)' : 'var(--border-strong)' }}
        aria-label={`${setting.label}: ${enabled ? 'on' : 'off'}`}
      >
        <span
          className="absolute top-0.5 h-4 w-4 transition-transform"
          style={{
            background: 'var(--paper)',
            transform: enabled ? 'translateX(20px)' : 'translateX(2px)',
          }}
        />
      </button>
    </div>
  );
}

export default function NotificationsSettingsRoute() {
  const [permissionGranted, setPermissionGranted] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted',
  );

  const requestPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setPermissionGranted(result === 'granted');
  };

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
          Notifications
        </h2>
        <p
          className="text-[var(--text-secondary)] mb-6"
          style={{ fontFamily: 'var(--font-body)', fontSize: '13px', lineHeight: '1.5' }}
        >
          Choose what Halftone tells you about.
        </p>

        {/* Permission banner */}
        {!permissionGranted && (
          <div
            className="flex items-start gap-3 p-4 mb-6"
            style={{ background: 'var(--bg-inset)', border: '1px solid var(--border)' }}
          >
            <BellOff
              size={16}
              className="flex-shrink-0 mt-0.5 text-[var(--text-secondary)]"
              aria-hidden="true"
            />
            <div className="flex-1">
              <p
                className="font-medium text-[var(--text-primary)] mb-1"
                style={{ fontFamily: 'var(--font-body)', fontSize: '13px' }}
              >
                Enable desktop notifications
              </p>
              <p
                className="text-[var(--text-secondary)] mb-3"
                style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
              >
                Allow Halftone to send notifications for new releases, concerts, and your weekly
                digest.
              </p>
              <button
                type="button"
                onClick={requestPermission}
                className="flex items-center gap-1.5 px-3 py-1.5 font-medium"
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '12px',
                  background: 'var(--ink)',
                  color: 'var(--paper)',
                }}
              >
                <Bell size={11} aria-hidden="true" />
                Allow notifications
              </button>
            </div>
          </div>
        )}

        {/* Notification settings */}
        <section aria-label="Notification types">
          {NOTIF_SETTINGS.map((setting) => (
            <NotifRow key={setting.id} setting={setting} />
          ))}
        </section>

        <p
          className="mt-6 text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-body)', fontSize: '12px', lineHeight: '1.5' }}
        >
          Notification timing respects your Do Not Disturb settings. We never send promotional push
          notifications.
        </p>
      </motion.div>
    </div>
  );
}
