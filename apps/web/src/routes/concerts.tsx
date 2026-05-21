/**
 * Concerts route — /concerts (HALFTONE_SPEC.md §4.9)
 *
 * "Live music near you." Hero → filter chips → magazine-asymmetric grid
 * → saved shelf. When Bandsintown isn't connected we render an editorial
 * empty-state hero + a live-recordings fallback shelf instead of crashing.
 *
 * Wave B7 — full rebuild. Replaces the prior mock-data card list.
 */

import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConcertCard } from '../components/concerts/ConcertCard';
import { ConcertEmptyState } from '../components/concerts/ConcertEmptyState';
import { ConcertFilters } from '../components/concerts/ConcertFilters';
import { ConcertHero } from '../components/concerts/ConcertHero';
import {
  ConcertErrorState,
  ConcertLoadingState,
  ConcertNoMatchesState,
  SavedEmptyState,
} from '../components/concerts/ConcertStates';
import { LiveRecordingCard } from '../components/concerts/LiveRecordingCard';
import { DEMO_CONCERTS } from '../components/concerts/demoConcerts';
import { filterConcerts, sortConcerts } from '../components/concerts/filterConcerts';
import type {
  Concert,
  DistanceFilter,
  MatchFilter,
  TimeFilter,
} from '../components/concerts/types';
import { useConcerts } from '../components/concerts/useConcerts';
import { useLiveRecordings } from '../components/concerts/useLiveRecordings';
import { useSavedConcerts } from '../components/concerts/useSavedConcerts';
import { useTopArtists } from '../components/concerts/useTopArtists';
import { useLibraryStore } from '../stores/libraryStore';
import { useUIStore } from '../stores/uiStore';

// ── Sub-components ────────────────────────────────────────────────────────────

interface ConcertGridProps {
  concerts: Concert[];
  saved: ReadonlyArray<Concert>;
  onTickets: (c: Concert) => void;
  onSaveToggle: (c: Concert) => void;
  onArtistClick: (c: Concert) => void;
}

function ConcertGrid({
  concerts,
  saved,
  onTickets,
  onSaveToggle,
  onArtistClick,
}: ConcertGridProps) {
  // Magazine asymmetric: first card is feature (double-wide on >=md),
  // rest flow standard. NEVER a 12-identical-squares grid.
  const [feature, ...rest] = concerts;

  return (
    <div
      className="grid gap-4 md:gap-5"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}
    >
      {feature && (
        <div className="md:col-span-2" style={{ gridColumn: 'span 2' }}>
          <ConcertCard
            concert={feature}
            variant="feature"
            index={0}
            saved={saved.some((s) => s.id === feature.id)}
            onTickets={() => onTickets(feature)}
            onSaveToggle={() => onSaveToggle(feature)}
            onArtistClick={() => onArtistClick(feature)}
          />
        </div>
      )}
      {rest.map((c, i) => (
        <ConcertCard
          key={c.id}
          concert={c}
          variant="standard"
          index={i + 1}
          saved={saved.some((s) => s.id === c.id)}
          onTickets={() => onTickets(c)}
          onSaveToggle={() => onSaveToggle(c)}
          onArtistClick={() => onArtistClick(c)}
        />
      ))}
    </div>
  );
}

interface SectionTitleProps {
  kicker: string;
  title: string;
  caption?: string;
  testId?: string;
}

function SectionTitle({ kicker, title, caption, testId }: SectionTitleProps) {
  return (
    <header className="mb-5" data-testid={testId}>
      <p
        className="uppercase mb-1"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'var(--text-secondary)',
        }}
      >
        {kicker}
      </p>
      <h2
        className="italic"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(32px, 4.5vw, 56px)',
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}
      >
        {title}
      </h2>
      {caption && (
        <p
          className="mt-2"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.55,
            maxWidth: '52ch',
          }}
        >
          {caption}
        </p>
      )}
    </header>
  );
}

// ── Route ─────────────────────────────────────────────────────────────────────

export default function ConcertsRoute() {
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const htPlaylists = useLibraryStore((s) => s.htPlaylists);

  const topArtists = useTopArtists(8);
  const { concerts, loading, error, degraded, retry, note } = useConcerts();
  const { saved, isSaved, toggle: toggleSaved } = useSavedConcerts();

  const [time, setTime] = useState<TimeFilter>('any');
  const [distance, setDistance] = useState<DistanceFilter>('any');
  const [match, setMatch] = useState<MatchFilter>('all');

  const topArtistsLower = useMemo(() => topArtists.map((a) => a.name.toLowerCase()), [topArtists]);

  const filtered = useMemo(() => {
    const result = filterConcerts({
      concerts,
      time,
      distance,
      match,
      topArtistsLower,
    });
    return sortConcerts(result);
  }, [concerts, time, distance, match, topArtistsLower]);

  const heroConcert = filtered[0] ?? concerts[0] ?? null;
  const restConcerts = heroConcert ? filtered.filter((c) => c.id !== heroConcert.id) : filtered;

  // Fallback path: degraded API → editorial empty state hero + live recordings shelf.
  const liveRecordings = useLiveRecordings(topArtists, { enabled: degraded, perArtist: 3 });

  function handleTickets(concert: Concert) {
    // Honour the actual <a target="_blank"> from the card; the toast is
    // here so users see something happened on a synthetic click in tests.
    pushToast({
      message: `Opening ${concert.artist} on Bandsintown`,
      description: `${concert.venue} · ${concert.date}`,
      tone: 'info',
    });
  }

  function handleHeroTickets() {
    if (!heroConcert) return;
    handleTickets(heroConcert);
    window.open(heroConcert.ticketsUrl, '_blank', 'noopener,noreferrer');
  }

  function handleArtistClick(concert: Concert) {
    const slug = concert.artist
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    // If the user has the artist in any saved playlist or library, prefer
    // the in-app artist page. Otherwise route to /search with the artist
    // as the query — search will produce playable results across sources.
    const inLibrary = htPlaylists.some((p) =>
      p.name.toLowerCase().includes(concert.artist.toLowerCase()),
    );
    if (inLibrary) {
      navigate(`/library/artists/${slug}`);
    } else {
      navigate(`/search?q=${encodeURIComponent(concert.artist)}`);
    }
  }

  function clearFilters() {
    setTime('any');
    setDistance('any');
    setMatch('all');
  }

  return (
    <div
      className="flex-1 min-h-0 overflow-y-auto"
      style={{ background: 'var(--bg-primary)' }}
      data-testid="concerts-route"
    >
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      {degraded ? (
        <ConcertEmptyState />
      ) : heroConcert ? (
        <ConcertHero
          concert={heroConcert}
          saved={isSaved(heroConcert.id)}
          onSaveToggle={() => toggleSaved(heroConcert)}
          onTickets={handleHeroTickets}
        />
      ) : loading ? (
        // First-paint skeleton hero: tall ink panel + halftone dot pulse
        <div
          className="relative overflow-hidden"
          style={{
            background: 'var(--ink)',
            minHeight: 'clamp(420px, 60vh, 640px)',
          }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(244,239,230,0.16) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          />
          <motion.div
            className="absolute bottom-10 left-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ duration: 0.5 }}
          >
            <p
              className="italic"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(72px, 10vw, 144px)',
                lineHeight: 0.9,
                color: 'var(--paper)',
                opacity: 0.18,
              }}
            >
              Loading shows…
            </p>
          </motion.div>
        </div>
      ) : null}

      <div className="px-5 md:px-10 py-8 md:py-12 max-w-[1440px] mx-auto">
        {/* ── Filters ──────────────────────────────────────────────────────── */}
        {!degraded && (
          <section className="mb-10" aria-label="Concert filters">
            <ConcertFilters
              time={time}
              distance={distance}
              match={match}
              hasUserTaste={topArtists.length > 0}
              onChangeTime={setTime}
              onChangeDistance={setDistance}
              onChangeMatch={setMatch}
            />
            {note && (
              <p
                className="mt-3 uppercase"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.08em',
                  color: 'var(--text-secondary)',
                }}
              >
                · {note}
              </p>
            )}
          </section>
        )}

        {/* ── Main feed ───────────────────────────────────────────────────── */}
        {!degraded && (
          <section className="mb-16" aria-label="Upcoming concerts">
            {loading && concerts.length === 0 ? (
              <ConcertLoadingState />
            ) : error && concerts.length === 0 ? (
              <ConcertErrorState message={error} onRetry={retry} />
            ) : filtered.length === 0 ? (
              <ConcertNoMatchesState onClearFilters={clearFilters} />
            ) : restConcerts.length > 0 ? (
              <>
                <SectionTitle
                  kicker={`Up next · ${restConcerts.length + 1} shows`}
                  title="More live music for you."
                  caption="Ranked by your top artists, your location, and what's coming up."
                  testId="concerts-feed-title"
                />
                <ConcertGrid
                  concerts={restConcerts}
                  saved={saved}
                  onTickets={handleTickets}
                  onSaveToggle={toggleSaved}
                  onArtistClick={handleArtistClick}
                />
              </>
            ) : null}
          </section>
        )}

        {/* ── Degraded fallback: live recordings shelf ─────────────────────── */}
        {degraded && (
          <section className="mb-16" aria-label="Live recordings from your top artists">
            <SectionTitle
              kicker="Crate-digging · Internet Archive"
              title="Live recordings on tap."
              caption={
                topArtists.length > 0
                  ? `Pulled from your saved artists on the Internet Archive's etree collection.`
                  : `Once you've listened to a few tracks, this shelf will pull live recordings from your saved artists.`
              }
              testId="concerts-live-recordings-title"
            />
            {topArtists.length === 0 ? (
              <DemoGrid />
            ) : liveRecordings.loading ? (
              <ConcertLoadingState />
            ) : liveRecordings.recordings.length === 0 ? (
              <p
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: '14px',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55,
                }}
              >
                {liveRecordings.error
                  ? 'Could not reach the Internet Archive. Try again later.'
                  : 'No live recordings turned up for your top artists yet.'}
              </p>
            ) : (
              <div
                className="grid gap-3 md:gap-4"
                style={{
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                }}
              >
                {liveRecordings.recordings.map((rec, i) => (
                  <LiveRecordingCard key={rec.id} recording={rec} index={i} />
                ))}
              </div>
            )}
          </section>
        )}

        {/* ── Saved shelf ─────────────────────────────────────────────────── */}
        <section aria-label="Saved concerts" data-testid="concerts-saved-shelf">
          <SectionTitle kicker={`Saved · ${saved.length}`} title="Saved for the calendar." />
          {saved.length === 0 ? (
            <SavedEmptyState />
          ) : (
            <div
              className="grid gap-4 md:gap-5"
              style={{
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              }}
            >
              {saved.map((c, i) => (
                <ConcertCard
                  key={c.id}
                  concert={c}
                  variant="standard"
                  index={i}
                  saved
                  onTickets={() => handleTickets(c)}
                  onSaveToggle={() => toggleSaved(c)}
                  onArtistClick={() => handleArtistClick(c)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Colophon (editorial footer) ─────────────────────────────────── */}
        <footer className="mt-16 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
          <p
            className="uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.1em',
              color: 'var(--text-secondary)',
            }}
          >
            Concerts · {degraded ? 'Source: Internet Archive (etree)' : 'Source: Bandsintown'} ·
            Ranked by your taste, never paid
          </p>
        </footer>

        {/* ── A11y: hidden bookmark icon hint for screen readers ───────── */}
        <span className="sr-only">
          <Bookmark size={1} aria-hidden="true" /> Saved concerts live in your browser only.
        </span>
      </div>
    </div>
  );
}

// ── Demo grid (only shown when degraded + no user history) ───────────────────

function DemoGrid() {
  const { saved, isSaved, toggle } = useSavedConcerts();
  const pushToast = useUIStore((s) => s.pushToast);
  const navigate = useNavigate();

  function handleTickets(c: Concert) {
    pushToast({
      message: `Opening ${c.artist} on Bandsintown`,
      description: 'Find venues + dates worldwide',
      tone: 'info',
    });
  }

  function handleArtistClick(c: Concert) {
    navigate(`/search?q=${encodeURIComponent(c.artist)}`);
  }

  return (
    <div className="space-y-4">
      <p
        className="uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          color: 'var(--text-secondary)',
        }}
      >
        · Editorial picks while we wait for your listening data
      </p>
      <div
        className="grid gap-4 md:gap-5"
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        }}
      >
        {DEMO_CONCERTS.map((c, i) => (
          <ConcertCard
            key={c.id}
            concert={c}
            variant="standard"
            index={i}
            saved={isSaved(c.id)}
            onTickets={() => handleTickets(c)}
            onSaveToggle={() => toggle(c)}
            onArtistClick={() => handleArtistClick(c)}
          />
        ))}
      </div>
      <p
        className="uppercase"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.08em',
          color: 'var(--text-secondary)',
        }}
      >
        * Sample placements — every "Get tickets" goes to a Bandsintown artist search.
      </p>
      <p className="sr-only">{saved.length} concerts saved so far.</p>
    </div>
  );
}
