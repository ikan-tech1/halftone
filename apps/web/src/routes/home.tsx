/**
 * Home (`/`) — the magazine cover of Halftone.
 *
 * Spec ref: HALFTONE_SPEC.md §4.3
 *  - Hero band (60vh)
 *  - Shelf 1: For You (with one double-width feature card)
 *  - Shelf 2: Recently Played
 *  - Shelf 3: New from Artists You Follow
 *  - Shelf 4: Tonight's Mood (context-aware)
 *  - Shelf 5: Long Lost
 *  - Editorial colophon footer
 *
 * States: empty (no library), loading (halftone dot field, < 400ms), error.
 *
 * Composition lives in apps/web/src/components/home/* — this file just
 * wires data → presentation. Player + library access goes through the
 * canonical stores (no rewriting of catalog/audio APIs).
 */
import { NavLink } from 'react-router-dom';
import { Colophon } from '../components/home/Colophon';
import { FeatureCard } from '../components/home/FeatureCard';
import { Hero } from '../components/home/Hero';
import { HeroError } from '../components/home/HeroError';
import { HeroLoading } from '../components/home/HeroLoading';
import { Shelf } from '../components/home/Shelf';
import { TrackCard } from '../components/home/TrackCard';
import { useHomeShelves } from '../components/home/useHomeShelves';
import { MoodFromText } from '../components/mood-from-text/MoodFromText';

import './home.css';

const SEE_ALL_LINK_STYLE: React.CSSProperties = {
  fontFamily: 'var(--ht-font-mono)',
  fontSize: 11,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
  color: 'var(--ht-text-muted)',
  textDecoration: 'none',
  padding: '6px 10px',
  border: '1px solid transparent',
  transition: 'color 120ms var(--ht-ease-poster), border-color 120ms var(--ht-ease-poster)',
};

function SeeAll({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <NavLink
      to={to}
      style={SEE_ALL_LINK_STYLE}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.color = 'var(--ht-text)';
        (e.currentTarget as HTMLElement).style.borderColor = 'var(--ht-rule-strong)';
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.color = 'var(--ht-text-muted)';
        (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
      }}
    >
      {children} →
    </NavLink>
  );
}

export default function HomeRoute() {
  const {
    hero,
    heroQueue,
    caption,
    shelves,
    sampleTracks,
    curatorNote,
    issueLine,
    loading,
    error,
  } = useHomeShelves();

  const refresh = (): void => {
    window.location.reload();
  };

  // Error state — only show if we have NO tracks to fall back on.
  if (error && !hero) {
    return (
      <div className="ht-home-root">
        <HeroError onRetry={refresh} message={error} />
      </div>
    );
  }

  // Loading state — only when we genuinely have nothing yet.
  if (loading && !hero) {
    return (
      <div className="ht-home-root">
        <HeroLoading />
      </div>
    );
  }

  // Map: shelf slug → /library subroute (best-effort).
  const seeAllRoute = (id: string): string => {
    switch (id) {
      case 'recently-played':
        return '/library/recent';
      case 'new-releases':
        return '/library/artists';
      case 'long-lost':
        return '/library/liked';
      default:
        return '/library';
    }
  };

  return (
    <div className="ht-home-root">
      <Hero track={hero} queue={heroQueue} sampleTracks={sampleTracks} caption={caption} />

      <MoodFromText />

      {shelves.length === 0 && hero === null ? (
        // Catalog loaded but yielded nothing — render the curator footer alone.
        <Colophon curatorNote={curatorNote} issueLine={issueLine} />
      ) : (
        <>
          {shelves.map((shelf) => {
            const cards = shelf.tracks;
            const featureIdx = shelf.featureIndex ?? null;
            return (
              <Shelf
                key={shelf.id}
                id={shelf.id}
                kicker={shelf.kicker}
                title={shelf.title}
                meta={shelf.meta}
                trailing={<SeeAll to={seeAllRoute(shelf.id)}>See all</SeeAll>}
              >
                {cards.map((track, i) => {
                  const queueAfter = cards.slice(i + 1, i + 10);
                  if (i === featureIdx) {
                    return (
                      <FeatureCard
                        key={track.id}
                        track={track}
                        kicker={shelf.featureKicker ?? shelf.kicker}
                        queueAfter={queueAfter}
                        index={i}
                      />
                    );
                  }
                  return (
                    <TrackCard key={track.id} track={track} queueAfter={queueAfter} index={i} />
                  );
                })}
              </Shelf>
            );
          })}

          <Colophon curatorNote={curatorNote} issueLine={issueLine} />
        </>
      )}
    </div>
  );
}
