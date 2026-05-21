/**
 * Settings › About — /settings/about
 *
 * HALFTONE_SPEC.md §4.10:
 * - Halftone wordmark (display italic large)
 * - Version + build date + git sha (mono caption)
 * - Tagline italic: "A music app shaped by editorial design."
 * - Links: GitHub · Spec · Credits (open in new tab)
 * - Font credits: PP Editorial New / PP Neue Machina / Söhne / PP Fraktion Mono
 * - Color credits: 8 named hues with swatches
 * - Tech credits
 * - Small italic footer: "Made with type, type, and more type."
 */

import { ExternalLink, Github } from 'lucide-react';
import { SettingsPage, SettingsSection } from '../../components/settings/EditorialSettings';

const APP_VERSION = '0.1.0';
const BUILD_DATE = '2026-05-22';
const GIT_SHA = 'wave-b8';

const FONT_CREDITS: Array<{ family: string; role: string; sample: string }> = [
  { family: 'PP Editorial New', role: 'Display', sample: 'Aa' },
  { family: 'PP Neue Machina', role: 'Machine', sample: 'A1' },
  { family: 'Söhne', role: 'Body', sample: 'Aa' },
  { family: 'PP Fraktion Mono', role: 'Mono', sample: '01' },
];

const COLOR_CREDITS: Array<{ name: string; hex: string; usage: string }> = [
  { name: 'Risograph Orange', hex: '#FF4D2E', usage: 'Primary accent' },
  { name: 'Acid Lime', hex: '#C8FF00', usage: 'AI / machine surfaces' },
  { name: 'Cobalt', hex: '#1E3FFF', usage: 'Focus / link' },
  { name: 'Bruise', hex: '#3B0F4A', usage: 'Late-night canvas' },
  { name: 'Hot Coral', hex: '#FF5B5B', usage: 'Like / favourite' },
  { name: 'Mustard Ochre', hex: '#E2A93B', usage: 'Caption / kicker' },
  { name: 'Press Black', hex: '#0B0A07', usage: 'Ink / body text' },
  { name: 'Newsprint', hex: '#F4EFE6', usage: 'Paper canvas' },
];

const TECH_CREDITS: Array<{ name: string; role: string }> = [
  { name: 'React 19', role: 'Component runtime' },
  { name: 'Vite', role: 'Build pipeline' },
  { name: 'Zustand', role: 'Client state' },
  { name: 'Howler', role: '<audio> abstraction' },
  { name: 'Three.js', role: 'Shader visualizers' },
  { name: 'Tailwind v4', role: 'Layout glue' },
  { name: 'OpenRouter', role: 'LLM gateway' },
  { name: 'Lucide', role: 'Icon set' },
];

const LINKS: Array<{ label: string; href: string }> = [
  { label: 'GitHub', href: 'https://github.com/halftone-fm' },
  { label: 'Spec', href: 'https://github.com/halftone-fm/spec' },
  { label: 'Credits', href: 'https://github.com/halftone-fm/halftone#credits' },
];

export default function AboutSettingsRoute() {
  return (
    <SettingsPage section="About" title="About" intro="A music app shaped by editorial design.">
      {/* Wordmark + version */}
      <SettingsSection kicker="Build" title="Halftone today">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
            paddingTop: 6,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--ht-font-display)',
              fontStyle: 'italic',
              fontWeight: 400,
              fontSize: 'clamp(64px, 12vw, 160px)',
              lineHeight: 0.85,
              letterSpacing: '-0.02em',
              color: 'var(--ht-text)',
            }}
          >
            halftone
          </span>
          <dl
            style={{
              margin: 0,
              display: 'grid',
              gap: 4,
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-text-muted)',
            }}
          >
            <DlRow term="Version" definition={`v${APP_VERSION}`} />
            <DlRow term="Build" definition={BUILD_DATE} />
            <DlRow term="Commit" definition={GIT_SHA} />
          </dl>
        </div>
      </SettingsSection>

      {/* Links */}
      <SettingsSection kicker="Links" title="Where the work lives">
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label} (opens in new tab)`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 16px',
                  border: '1.5px solid var(--ht-rule-strong)',
                  background: 'transparent',
                  color: 'var(--ht-text)',
                  textDecoration: 'none',
                  fontFamily: 'var(--ht-font-body)',
                  fontSize: 14,
                  fontWeight: 600,
                  transition:
                    'background var(--ht-dur-micro) var(--ht-ease-poster), border-color var(--ht-dur-micro) var(--ht-ease-poster), color var(--ht-dur-micro) var(--ht-ease-poster)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--ht-text)';
                  e.currentTarget.style.color = 'var(--ht-surface)';
                  e.currentTarget.style.borderColor = 'var(--ht-text)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--ht-text)';
                  e.currentTarget.style.borderColor = 'var(--ht-rule-strong)';
                }}
              >
                {link.label === 'GitHub' ? (
                  <Github size={14} aria-hidden="true" />
                ) : (
                  <ExternalLink size={14} aria-hidden="true" />
                )}
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </SettingsSection>

      {/* Typography */}
      <SettingsSection
        kicker="Type stack"
        title="Four faces, one voice"
        description="Display for hero italic. Machine for AI surfaces. Body for prose. Mono for technical truth."
      >
        <div
          style={{
            display: 'grid',
            gap: 14,
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          }}
        >
          {FONT_CREDITS.map((font) => (
            <div
              key={font.family}
              style={{
                border: '1.5px solid var(--ht-rule)',
                padding: 18,
                background: 'var(--ht-surface)',
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontFamily:
                    font.role === 'Display'
                      ? 'var(--ht-font-display)'
                      : font.role === 'Machine'
                        ? 'var(--ht-font-machine)'
                        : font.role === 'Body'
                          ? 'var(--ht-font-body)'
                          : 'var(--ht-font-mono)',
                  fontStyle: font.role === 'Display' ? 'italic' : 'normal',
                  fontSize: 'clamp(40px, 6vw, 56px)',
                  lineHeight: 1,
                  letterSpacing: font.role === 'Display' ? '-0.02em' : 'normal',
                  color: 'var(--ht-text)',
                }}
              >
                {font.sample}
              </p>
              <p
                style={{
                  margin: 0,
                  marginTop: 12,
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 10,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-ochre)',
                }}
              >
                {font.role}
              </p>
              <p
                style={{
                  margin: 0,
                  marginTop: 4,
                  fontFamily: 'var(--ht-font-body)',
                  fontSize: 14,
                  color: 'var(--ht-text)',
                  fontWeight: 500,
                }}
              >
                {font.family}
              </p>
            </div>
          ))}
        </div>
      </SettingsSection>

      {/* Color */}
      <SettingsSection
        kicker="Colour stack"
        title="Eight named hues"
        description="The full palette Halftone ever uses for chrome. Adaptive mode rebinds these from the playing track."
      >
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'grid',
            gap: 14,
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          }}
        >
          {COLOR_CREDITS.map((color) => (
            <li
              key={color.hex}
              style={{
                border: '1.5px solid var(--ht-rule)',
                padding: 0,
                background: 'var(--ht-surface)',
                overflow: 'hidden',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  height: 88,
                  background: color.hex,
                }}
              />
              <div style={{ padding: 14 }}>
                <p
                  style={{
                    margin: 0,
                    fontFamily: 'var(--ht-font-body)',
                    fontSize: 14,
                    color: 'var(--ht-text)',
                    fontWeight: 500,
                  }}
                >
                  {color.name}
                </p>
                <p
                  style={{
                    margin: 0,
                    marginTop: 2,
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 11,
                    letterSpacing: '0.04em',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {color.hex}
                </p>
                <p
                  style={{
                    margin: 0,
                    marginTop: 6,
                    fontFamily: 'var(--ht-font-mono)',
                    fontSize: 10,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--ht-text-muted)',
                  }}
                >
                  {color.usage}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </SettingsSection>

      {/* Tech credits */}
      <SettingsSection
        kicker="Built on"
        title="Open shoulders"
        description="The libraries Halftone leans on. None are AGPL — everything in this list is MIT, BSD, Apache, or ISC."
      >
        <ul
          style={{
            listStyle: 'none',
            margin: 0,
            padding: 0,
            display: 'grid',
            gap: 0,
          }}
        >
          {TECH_CREDITS.map((tech) => (
            <li
              key={tech.name}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 16,
                padding: '14px 0',
                borderBottom: '1px solid var(--ht-rule)',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--ht-font-body)',
                  fontSize: 16,
                  color: 'var(--ht-text)',
                  fontWeight: 500,
                }}
              >
                {tech.name}
              </span>
              <span
                style={{
                  fontFamily: 'var(--ht-font-mono)',
                  fontSize: 11,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--ht-text-muted)',
                }}
              >
                {tech.role}
              </span>
            </li>
          ))}
        </ul>
      </SettingsSection>

      {/* Footer */}
      <p
        style={{
          marginTop: 48,
          textAlign: 'center',
          fontFamily: 'var(--ht-font-display)',
          fontStyle: 'italic',
          fontSize: 18,
          color: 'var(--ht-text-muted)',
        }}
      >
        Made with type, type, and more type.
      </p>
    </SettingsPage>
  );
}

function DlRow({ term, definition }: { term: string; definition: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
      <dt style={{ opacity: 0.7 }}>{term}</dt>
      <dd style={{ margin: 0, color: 'var(--ht-text)' }}>{definition}</dd>
    </div>
  );
}
