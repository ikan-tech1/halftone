/**
 * Settings index — /settings
 *
 * HALFTONE_SPEC.md §4.10: hero italic display "Settings", sub-mono
 * caption "TUNE EVERY DIAL", asymmetric grid of 9 section cards. NOT a
 * 3x3 of identical squares — one hero card spans wider, the rest are
 * varied. Each card uses a lucide icon, italic display name, mono
 * description.
 */

import {
  Bell,
  Database,
  Info,
  Mic,
  Radio,
  Settings2,
  ShieldCheck,
  User,
  Volume2,
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface IconProps {
  size?: number;
  strokeWidth?: number;
  'aria-hidden'?: boolean;
}

interface SectionCard {
  path: string;
  name: string;
  description: string;
  icon: ComponentType<IconProps>;
  /** Grid placement: full row (hero), wide, or standard. */
  size: 'hero' | 'wide' | 'standard';
}

/**
 * Section order chosen for editorial scan: most-touched first (Audio, DJ),
 * then taxonomy outward (Sources, Visualizer), then personal (Notifications,
 * Account), then governance (Privacy, Storage), then About as outro.
 */
const SECTIONS: SectionCard[] = [
  {
    path: '/settings/audio',
    name: 'Audio',
    description: 'Crossfade · normalization · EQ · output device · quality',
    icon: Volume2,
    size: 'hero',
  },
  {
    path: '/settings/dj',
    name: 'DJ',
    description: 'Voice · persona · tools · how the DJ thinks',
    icon: Mic,
    size: 'wide',
  },
  {
    path: '/settings/visualizer',
    name: 'Visualizer',
    description: 'Default mode · particle quality · reactivity · blur',
    icon: Settings2,
    size: 'wide',
  },
  {
    path: '/settings/sources',
    name: 'Sources',
    description: 'Catalog providers, live music, lyrics, AI',
    icon: Radio,
    size: 'standard',
  },
  {
    path: '/settings/notifications',
    name: 'Notifications',
    description: 'Browser pushes · daily mix · quiet hours',
    icon: Bell,
    size: 'standard',
  },
  {
    path: '/settings/account',
    name: 'Account',
    description: 'Profile · canvas · connected services',
    icon: User,
    size: 'standard',
  },
  {
    path: '/settings/privacy',
    name: 'Privacy',
    description: 'Analytics · crash reports · export or delete data',
    icon: ShieldCheck,
    size: 'standard',
  },
  {
    path: '/settings/storage',
    name: 'Storage',
    description: 'Saved tracks · local uploads · cache · cover art',
    icon: Database,
    size: 'standard',
  },
  {
    path: '/settings/about',
    name: 'About',
    description: 'Version · credits · font and color stack',
    icon: Info,
    size: 'standard',
  },
];

function Card({ section, isHero }: { section: SectionCard; isHero: boolean }) {
  const Icon = section.icon;
  return (
    <Link
      to={section.path}
      aria-label={`${section.name} settings — ${section.description}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        background: 'var(--ht-surface)',
        border: '1.5px solid var(--ht-rule)',
        color: 'var(--ht-text)',
        textDecoration: 'none',
        padding: isHero ? 'clamp(24px, 4vw, 40px)' : '22px 22px 24px',
        minHeight: isHero ? 'clamp(220px, 26vw, 320px)' : 180,
        transition:
          'border-color var(--ht-dur-micro) var(--ht-ease-poster), background var(--ht-dur-micro) var(--ht-ease-poster)',
      }}
      onMouseEnter={(e) => {
        const card = e.currentTarget;
        card.style.borderColor = 'var(--ht-text)';
        card.style.background = 'var(--ht-surface-sunk)';
      }}
      onMouseLeave={(e) => {
        const card = e.currentTarget;
        card.style.borderColor = 'var(--ht-rule)';
        card.style.background = 'var(--ht-surface)';
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: isHero ? 56 : 40,
            height: isHero ? 56 : 40,
            background: 'var(--ht-text)',
            color: 'var(--ht-surface)',
            flexShrink: 0,
          }}
        >
          <Icon size={isHero ? 24 : 18} strokeWidth={1.6} aria-hidden />
        </span>
      </div>
      <div>
        <h2
          style={{
            fontFamily: 'var(--ht-font-display)',
            fontStyle: 'italic',
            fontWeight: 400,
            fontSize: isHero ? 'clamp(40px, 6vw, 72px)' : 'clamp(28px, 3.4vw, 40px)',
            lineHeight: 0.96,
            letterSpacing: '-0.01em',
            color: 'var(--ht-text)',
            margin: 0,
            marginBottom: 10,
          }}
        >
          {section.name}
        </h2>
        <p
          style={{
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 11,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          {section.description}
        </p>
      </div>
    </Link>
  );
}

function Wordmark(): ReactNode {
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: 'var(--ht-font-display)',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: 'clamp(48px, 10vw, 120px)',
        lineHeight: 0.9,
        letterSpacing: '-0.02em',
        color: 'var(--ht-text)',
      }}
    >
      Settings
    </span>
  );
}

export default function SettingsIndexRoute() {
  const hero = SECTIONS.find((s) => s.size === 'hero');
  const wides = SECTIONS.filter((s) => s.size === 'wide');
  const standards = SECTIONS.filter((s) => s.size === 'standard');

  return (
    <article
      style={{
        background: 'var(--ht-surface)',
        color: 'var(--ht-text)',
        minHeight: '100%',
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: '0 auto',
          padding: 'clamp(28px, 5vw, 64px) clamp(16px, 4vw, 48px) 96px',
        }}
      >
        <header style={{ marginBottom: 'clamp(32px, 5vw, 64px)' }}>
          <p
            style={{
              fontFamily: 'var(--ht-font-mono)',
              fontSize: 11,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'var(--ht-ochre)',
              margin: 0,
              marginBottom: 16,
            }}
          >
            Tune every dial
          </p>
          <Wordmark />
          <p
            style={{
              marginTop: 18,
              fontFamily: 'var(--ht-font-body)',
              fontSize: 19,
              lineHeight: 1.45,
              color: 'var(--ht-text-muted)',
              maxWidth: 540,
            }}
          >
            Nine sections, each a deliberate choice. Pick one to tune what Halftone sounds, looks,
            and feels like.
          </p>
        </header>

        {/* Hero card — full width */}
        {hero && (
          <div style={{ marginBottom: 18 }}>
            <Card section={hero} isHero />
          </div>
        )}

        {/* Wide cards — two-up */}
        {wides.length > 0 && (
          <div
            style={{
              display: 'grid',
              gap: 18,
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              marginBottom: 18,
            }}
          >
            {wides.map((s) => (
              <Card key={s.path} section={s} isHero={false} />
            ))}
          </div>
        )}

        {/* Standard cards — magazine grid */}
        <div
          style={{
            display: 'grid',
            gap: 18,
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          }}
        >
          {standards.map((s) => (
            <Card key={s.path} section={s} isHero={false} />
          ))}
        </div>

        <footer
          style={{
            marginTop: 64,
            paddingTop: 24,
            borderTop: '1px solid var(--ht-rule)',
            fontFamily: 'var(--ht-font-mono)',
            fontSize: 10,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ht-text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <span>Halftone settings · v1</span>
          <span>Changes save instantly</span>
        </footer>
      </div>
    </article>
  );
}
