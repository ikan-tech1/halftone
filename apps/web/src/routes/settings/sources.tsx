/**
 * Settings › Sources — /settings/sources
 *
 * HALFTONE_SPEC.md §4.10: editorial grouping of catalog providers, live
 * music, lyrics, AI. Always-on sources show a green pill; togglable ones
 * use the paper-on-ink toggle; credentialed ones show input fields with a
 * "Get one" link. The Owl Alpha key is never displayed.
 */

import { Apple, ExternalLink, Github, Music, Radio, Server } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import {
  ActionButton,
  ConfirmInline,
  Input,
  ResetSection,
  SettingsPage,
  SettingsSection,
  StatusPill,
  Toggle,
} from '../../components/settings/EditorialSettings';
import { useUIStore } from '../../stores/uiStore';

const STORAGE_KEYS = {
  appleMusicEnabled: 'halftone:sources:apple-music',
  appleMusicToken: 'halftone:sources:apple-dev-token',
  subsonicEnabled: 'halftone:sources:subsonic',
  subsonicUrl: 'halftone:sources:subsonic-url',
  subsonicUser: 'halftone:sources:subsonic-user',
  subsonicPass: 'halftone:sources:subsonic-pass',
  bandsintownAppId: 'halftone:sources:bandsintown-id',
  lastfmKey: 'halftone:sources:lastfm-key',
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

function readString(key: string): string {
  try {
    return localStorage.getItem(key) ?? '';
  } catch {
    return '';
  }
}

function writeBool(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? 'true' : 'false');
  } catch {
    // ignore
  }
}

function writeString(key: string, value: string): void {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export default function SourcesSettingsRoute() {
  const pushToast = useUIStore((s) => s.pushToast);

  // Always-on providers: just shown with ACTIVE pills.

  // Apple Music (paid + optional, needs developer token)
  const [appleEnabled, setAppleEnabled] = useState(() =>
    readBool(STORAGE_KEYS.appleMusicEnabled, false),
  );
  const [appleToken, setAppleToken] = useState(() => readString(STORAGE_KEYS.appleMusicToken));

  // Subsonic / Navidrome
  const [subsonicEnabled, setSubsonicEnabled] = useState(() =>
    readBool(STORAGE_KEYS.subsonicEnabled, false),
  );
  const [subsonicUrl, setSubsonicUrl] = useState(() => readString(STORAGE_KEYS.subsonicUrl));
  const [subsonicUser, setSubsonicUser] = useState(() => readString(STORAGE_KEYS.subsonicUser));
  const [subsonicPass, setSubsonicPass] = useState(() => readString(STORAGE_KEYS.subsonicPass));

  // Bandsintown
  const [bandsintownId, setBandsintownId] = useState(() =>
    readString(STORAGE_KEYS.bandsintownAppId),
  );

  // Last.fm
  const [lastfmKey, setLastfmKey] = useState(() => readString(STORAGE_KEYS.lastfmKey));

  const [resetConfirm, setResetConfirm] = useState(false);

  useEffect(() => writeBool(STORAGE_KEYS.appleMusicEnabled, appleEnabled), [appleEnabled]);
  useEffect(() => writeString(STORAGE_KEYS.appleMusicToken, appleToken), [appleToken]);
  useEffect(() => writeBool(STORAGE_KEYS.subsonicEnabled, subsonicEnabled), [subsonicEnabled]);
  useEffect(() => writeString(STORAGE_KEYS.subsonicUrl, subsonicUrl), [subsonicUrl]);
  useEffect(() => writeString(STORAGE_KEYS.subsonicUser, subsonicUser), [subsonicUser]);
  useEffect(() => writeString(STORAGE_KEYS.subsonicPass, subsonicPass), [subsonicPass]);
  useEffect(() => writeString(STORAGE_KEYS.bandsintownAppId, bandsintownId), [bandsintownId]);
  useEffect(() => writeString(STORAGE_KEYS.lastfmKey, lastfmKey), [lastfmKey]);

  const handleReset = useCallback(() => {
    setAppleEnabled(false);
    setAppleToken('');
    setSubsonicEnabled(false);
    setSubsonicUrl('');
    setSubsonicUser('');
    setSubsonicPass('');
    setBandsintownId('');
    setLastfmKey('');
    setResetConfirm(false);
    pushToast({ message: 'Sources reset', description: 'Connections cleared.', tone: 'info' });
  }, [pushToast]);

  return (
    <SettingsPage
      section="Sources"
      title="Sources"
      intro="Halftone unifies every catalog into one search. The free floor is always on; the paid services are yours to plug in."
    >
      {/* Catalog providers */}
      <SettingsSection
        kicker="Catalog providers"
        title="What plays"
        description="The free catalog covers most of what you'll listen to. Paid sources extend the floor."
      >
        <ProviderRow
          icon={<Github size={18} aria-hidden="true" />}
          name="Internet Archive"
          caption="78s, live tapes, public-domain ambient. Always on."
          pill={<StatusPill label="Active" tone="active" />}
        />
        <ProviderRow
          icon={<Music size={18} aria-hidden="true" />}
          name="YouTube"
          caption="Every song ever recorded. Official IFrame player, no extraction."
          pill={<StatusPill label="Active" tone="active" />}
        />
        <ProviderRow
          icon={<Radio size={18} aria-hidden="true" />}
          name="Jamendo"
          caption="Independent artists, CC-licensed catalog."
          pill={<StatusPill label="Active" tone="active" />}
        />

        <Toggle
          label="Apple Music"
          whatThisDoes="Stream lossless from your Apple Music subscription"
          checked={appleEnabled && !!appleToken}
          onChange={(v) => setAppleEnabled(v)}
        />
        {appleEnabled && (
          <Input
            label="Developer token"
            whatThisDoes="Required for Apple Music · expires every 6 months"
            value={appleToken}
            onChange={setAppleToken}
            placeholder="eyJhbGciOi…"
            type="password"
            helper={
              <a
                href="https://developer.apple.com/account/resources/authkeys/list"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: 'var(--ht-text-muted)',
                  textDecoration: 'underline',
                  textUnderlineOffset: 2,
                }}
              >
                Get one
              </a>
            }
          />
        )}
        {appleEnabled && !appleToken && (
          <p
            style={{
              margin: 0,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 10,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-ochre)',
            }}
          >
            Requires Apple developer token
          </p>
        )}

        <Toggle
          label="Subsonic / Navidrome"
          whatThisDoes="Connect a self-hosted music server"
          checked={subsonicEnabled}
          onChange={setSubsonicEnabled}
        />
        {subsonicEnabled && (
          <>
            <Input
              label="Server URL"
              whatThisDoes="https or http URL where Navidrome is reachable"
              value={subsonicUrl}
              onChange={setSubsonicUrl}
              placeholder="https://music.example.com"
              type="url"
            />
            <Input
              label="Username"
              whatThisDoes="Account on the Subsonic-compatible server"
              value={subsonicUser}
              onChange={setSubsonicUser}
              placeholder="halftone"
            />
            <Input
              label="Password"
              whatThisDoes="Sent via salted MD5 per Subsonic API"
              value={subsonicPass}
              onChange={setSubsonicPass}
              type="password"
              placeholder="••••••••"
            />
          </>
        )}
      </SettingsSection>

      {/* Live music */}
      <SettingsSection
        kicker="Live music"
        title="What's playing tonight"
        description="Halftone matches the artists you listen to against tour announcements."
      >
        <Input
          label="Bandsintown app id"
          whatThisDoes="Lights up the Concerts page near-you matches"
          value={bandsintownId}
          onChange={setBandsintownId}
          placeholder="halftone"
          helper={
            <a
              href="https://www.artists.bandsintown.com/support/api-installation"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--ht-text-muted)',
                textDecoration: 'underline',
                textUnderlineOffset: 2,
              }}
            >
              Get one — it's free
            </a>
          }
        />
      </SettingsSection>

      {/* Lyrics */}
      <SettingsSection
        kicker="Lyrics"
        title="Words on the page"
        description="LRCLIB powers the synced lyrics shown on Now Playing. Always free, never throttled."
      >
        <ProviderRow
          icon={<Music size={18} aria-hidden="true" />}
          name="LRCLIB"
          caption="Community-edited synced lyrics database."
          pill={<StatusPill label="Active" tone="active" />}
        />
      </SettingsSection>

      {/* AI */}
      <SettingsSection
        kicker="AI"
        title="Who steers the DJ"
        description="OpenRouter Owl Alpha runs every model call. The key lives on the server — Halftone never reveals it client-side."
      >
        <ProviderRow
          icon={<Apple size={18} aria-hidden="true" />}
          name="Owl Alpha · OpenRouter"
          caption="Free streaming model. Used for DJ chat, search rewrites, and explanations."
          pill={<StatusPill label="Active" tone="active" />}
        />
      </SettingsSection>

      {/* Scrobbling */}
      <SettingsSection
        kicker="Scrobbling"
        title="Where listens go"
        description="Optional Last.fm scrobble. Halftone never sells your data; this is a one-way send only."
      >
        <Input
          label="Last.fm API key"
          whatThisDoes="Scrobble plays to your Last.fm profile"
          value={lastfmKey}
          onChange={setLastfmKey}
          placeholder="(blank to skip)"
          type="password"
          helper={
            <a
              href="https://www.last.fm/api/account/create"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: 'var(--ht-text-muted)',
                textDecoration: 'underline',
                textUnderlineOffset: 2,
              }}
            >
              Create one
            </a>
          }
        />
      </SettingsSection>

      {/* Reset */}
      {resetConfirm ? (
        <div style={{ marginTop: 32 }}>
          <ConfirmInline
            question="Reset all source connections?"
            hint="Forgets every URL, token, and credential on this device."
            confirmLabel="Reset"
            onConfirm={handleReset}
            onCancel={() => setResetConfirm(false)}
            danger
          />
        </div>
      ) : (
        <ResetSection label="Reset sources" onReset={() => setResetConfirm(true)} />
      )}
    </SettingsPage>
  );
}

// Always-on provider row (no toggle). Editorial rule between rows.
function ProviderRow({
  icon,
  name,
  caption,
  pill,
  external,
}: {
  icon: React.ReactNode;
  name: string;
  caption: string;
  pill?: React.ReactNode;
  external?: { href: string; label: string };
}) {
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
        {icon}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontFamily: 'var(--ht-font-body)',
            fontSize: 16,
            color: 'var(--ht-text)',
            margin: 0,
            fontWeight: 500,
            lineHeight: 1.2,
          }}
        >
          {name}
        </p>
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            margin: 0,
            marginTop: 4,
          }}
        >
          {caption}
        </p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>{pill}</div>
      {external && (
        <a
          href={external.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${external.label} (opens in new tab)`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            color: 'var(--ht-text-muted)',
            textDecoration: 'none',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          <ExternalLink size={12} aria-hidden="true" />
          {external.label}
        </a>
      )}
    </div>
  );
}
