/**
 * Settings › Account — /settings/account
 *
 * HALFTONE_SPEC.md §4.10:
 * - Profile name input (defaults to "Listener")
 * - Display canvas radio chips (Newsprint / Press Black / Bruise / Adaptive)
 * - Connected services list (read-only)
 * - Sign out button (graceful no-op with caption — Halftone is local-first)
 */

import type { ThemeName } from '@halftone/state';
import { Apple, LogOut, Music, Radio } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionButton,
  ConfirmInline,
  Input,
  RadioChips,
  ResetSection,
  SettingsPage,
  SettingsSection,
  StatusPill,
} from '../../components/settings/EditorialSettings';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  profile: 'halftone:account:profile-name',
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
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

const CANVAS_OPTIONS = [
  { id: 'newsprint', label: 'Newsprint' },
  { id: 'press-black', label: 'Press Black' },
  { id: 'bruise', label: 'Bruise' },
  { id: 'adaptive', label: 'Adaptive' },
];

interface ConnectedService {
  id: string;
  label: string;
  caption: string;
  icon: React.ReactNode;
  status: 'disconnected' | 'connected' | 'read-only';
}

const CONNECTED_SERVICES: ConnectedService[] = [
  {
    id: 'apple',
    label: 'Apple Music',
    caption: 'Add a developer token in Sources to connect',
    icon: <Apple size={18} aria-hidden="true" />,
    status: 'disconnected',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    caption: 'Read-only OAuth — playlist import only, never playback',
    icon: <Music size={18} aria-hidden="true" />,
    status: 'disconnected',
  },
  {
    id: 'lastfm',
    label: 'Last.fm',
    caption: 'Scrobble plays after they end',
    icon: <Radio size={18} aria-hidden="true" />,
    status: 'disconnected',
  },
];

export default function AccountSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  const [profileName, setProfileName] = useState<string>(() =>
    readLS(STORAGE_KEYS.profile, 'Listener'),
  );
  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => writeLS(STORAGE_KEYS.profile, profileName), [profileName]);

  // Apply canvas mode through the existing UIStore.
  const handleCanvasChange = useCallback(
    (id: string) => {
      setTheme(id as ThemeName);
    },
    [setTheme],
  );

  const handleSignOut = useCallback(() => {
    // Halftone is local-first — there's nothing to sign out of. Surface the
    // truth in a toast and the caption next to the button already says so.
    pushToast({
      message: 'Halftone is local-first',
      description: 'Your data already lives on this device.',
      tone: 'info',
    });
  }, [pushToast]);

  const handleReset = useCallback(() => {
    setProfileName('Listener');
    setTheme('newsprint');
    setResetConfirm(false);
    pushToast({ message: 'Account reset', tone: 'info' });
  }, [pushToast, setTheme]);

  return (
    <SettingsPage
      section="Account"
      title="Account"
      intro="Halftone runs on your device. The only person who needs your name is you — but it makes the chrome warmer."
    >
      {/* Profile */}
      <SettingsSection
        kicker="Profile"
        title="How Halftone greets you"
        description="Used on the home greeting and your listening fingerprint."
      >
        <Input
          label="Display name"
          whatThisDoes="Shown at the top of Home"
          value={profileName}
          onChange={setProfileName}
          placeholder="Listener"
        />
      </SettingsSection>

      {/* Canvas */}
      <SettingsSection
        kicker="Display"
        title="Which canvas you wear"
        description="Newsprint is daytime paper. Press Black is cinematic. Bruise is late-night focus. Adaptive rebinds chrome to the playing track."
      >
        <RadioChips
          ariaLabel="Display canvas"
          options={CANVAS_OPTIONS}
          value={theme}
          onChange={handleCanvasChange}
        />
        <CanvasPreviewRow current={theme} />
      </SettingsSection>

      {/* Connected services */}
      <SettingsSection
        kicker="Connected services"
        title="What's plugged in"
        description="Read-only view. Manage individual connections under Sources."
      >
        {CONNECTED_SERVICES.map((service) => (
          <ServiceRow key={service.id} service={service} />
        ))}
      </SettingsSection>

      {/* Sign out */}
      <SettingsSection
        kicker="Session"
        title="Sign out"
        description="Halftone is local-first. There's nothing to sign out of — your data already lives in this browser."
      >
        <ActionButton
          variant="ghost"
          onClick={handleSignOut}
          icon={<LogOut size={14} aria-hidden="true" />}
        >
          Sign out
        </ActionButton>
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset account settings?"
            hint="Profile name and canvas return to defaults. Connections are not touched."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset account" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

function ServiceRow({ service }: { service: ConnectedService }) {
  const pillLabel =
    service.status === 'connected'
      ? 'Connected'
      : service.status === 'read-only'
        ? 'Read-only'
        : 'Disconnected';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '14px 0',
        borderBottom: '1px solid var(--ht-rule)',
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
          background: 'var(--ht-surface-sunk)',
          color: 'var(--ht-text)',
          flexShrink: 0,
          border: '1px solid var(--ht-rule)',
        }}
      >
        {service.icon}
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
          {service.label}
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
          {service.caption}
        </p>
      </div>
      <StatusPill label={pillLabel} tone={service.status === 'connected' ? 'active' : 'inactive'} />
    </div>
  );
}

/** Editorial swatch row — four canvases shown side-by-side. */
function CanvasPreviewRow({ current }: { current: ThemeName }) {
  const swatches: Array<{
    id: ThemeName;
    background: string;
    text: string;
    accent: string;
    name: string;
  }> = [
    {
      id: 'newsprint',
      background: '#F4EFE6',
      text: '#0B0A07',
      accent: '#FF4D2E',
      name: 'Newsprint',
    },
    {
      id: 'press-black',
      background: '#0B0A07',
      text: '#F4EFE6',
      accent: '#FF4D2E',
      name: 'Press Black',
    },
    { id: 'bruise', background: '#3B0F4A', text: '#F4EFE6', accent: '#FF5B5B', name: 'Bruise' },
    {
      id: 'adaptive',
      background: 'linear-gradient(135deg,#1E3FFF,#FF4D2E)',
      text: '#F4EFE6',
      accent: '#C8FF00',
      name: 'Adaptive',
    },
  ];
  return (
    <div
      style={{
        display: 'grid',
        gap: 14,
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        paddingTop: 6,
      }}
    >
      {swatches.map((s) => {
        const active = s.id === current;
        return (
          <div
            key={s.id}
            aria-label={`${s.name} canvas swatch`}
            style={{
              position: 'relative',
              height: 100,
              padding: 12,
              background: s.background,
              color: s.text,
              border: `1.5px solid ${active ? 'var(--ht-text)' : 'var(--ht-rule)'}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--ht-font-display)',
                fontStyle: 'italic',
                fontSize: 22,
                lineHeight: 1,
              }}
            >
              Aa
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                {s.name}
              </span>
              <span
                aria-hidden="true"
                style={{
                  width: 14,
                  height: 14,
                  background: s.accent,
                }}
              />
            </div>
            {active && (
              <span
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: -1,
                  right: -1,
                  background: 'var(--ht-text)',
                  color: 'var(--ht-surface)',
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 9,
                  letterSpacing: '0.08em',
                  padding: '3px 6px',
                  textTransform: 'uppercase',
                }}
              >
                Live
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
