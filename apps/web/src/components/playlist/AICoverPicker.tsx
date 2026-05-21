/**
 * AICoverPicker — AI-3 cover + title picker
 *
 * VISION wedge: "When the user creates a playlist, after they add 5+ tracks
 *   the app proposes a title and cover. One-click accept; user can edit
 *   either."
 *
 * Renders three cover proposals + three title proposals. The user picks one
 * of each (or edits). When OPENROUTER_IMAGE_MODEL is configured server-side
 * the lead cover is image-gen output; the other two are deterministic
 * procedural compositions that we render client-side as SVG (no extra
 * round-trips, perfectly on-brand).
 */

import { motion } from 'framer-motion';
import { Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import {
  type CoverProposal,
  type PlaylistTitleProposal,
  type PlaylistTrackHint,
  useAIPlaylist,
} from '../../utils/use-ai-playlist';

interface AICoverPickerProps {
  tracks: PlaylistTrackHint[];
  initialTitle?: string;
  onAccept: (selection: { title: string; cover: CoverProposal }) => void;
  onDismiss?: () => void;
}

export function AICoverPicker({
  tracks,
  initialTitle = '',
  onAccept,
  onDismiss,
}: AICoverPickerProps): ReactNode {
  const { proposals, loading, error, regenerate, ready } = useAIPlaylist(tracks);

  const [titleIdx, setTitleIdx] = useState(0);
  const [coverIdx, setCoverIdx] = useState(0);
  const [editedTitle, setEditedTitle] = useState(initialTitle);
  const [editingTitle, setEditingTitle] = useState(false);

  // When proposals first arrive, seed the title field with the first proposal
  useEffect(() => {
    if (!proposals?.titles[0]) return;
    if (!editedTitle || editedTitle === initialTitle) {
      setEditedTitle(proposals.titles[0].title);
    }
  }, [proposals, initialTitle, editedTitle]);

  if (!ready) {
    return (
      <div
        className="p-4"
        style={{ border: '1px dashed var(--border-strong)' }}
        data-testid="ai-cover-picker-empty"
      >
        <p
          className="text-[var(--text-tertiary)] uppercase"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em' }}
        >
          Add 5+ tracks to see AI title + cover proposals
        </p>
      </div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="p-5"
      style={{
        background: 'var(--bg-surface, var(--bg-inset))',
        border: '1px solid var(--border-strong)',
      }}
      aria-label="AI playlist title and cover picker"
      data-testid="ai-cover-picker"
    >
      <header className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={12} className="text-[var(--cobalt)]" aria-hidden="true" />
          <p
            className="text-[var(--text-secondary)] uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
            }}
          >
            Halftone proposes
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={regenerate}
            className="inline-flex items-center gap-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.04em',
            }}
            aria-label="Regenerate proposals"
            disabled={loading}
          >
            {loading ? (
              <Loader2 size={11} className="animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw size={11} aria-hidden="true" />
            )}
            <span>Regenerate</span>
          </button>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.04em',
              }}
              aria-label="Dismiss proposals"
            >
              Dismiss
            </button>
          )}
        </div>
      </header>

      {/* Title proposals */}
      <fieldset className="mb-5">
        <legend
          className="text-[var(--text-tertiary)] uppercase mb-2"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em' }}
        >
          Title
        </legend>
        <ul className="flex flex-col gap-1" role="radiogroup" aria-label="Title proposals">
          {(proposals?.titles ?? Array.from({ length: 3 })).map((p, i) => {
            const proposal = (p as PlaylistTitleProposal | undefined) ?? null;
            return (
              <li key={`${proposal?.title ?? 'loading'}-${i}`}>
                <label
                  className="flex items-baseline gap-3 cursor-pointer hover:bg-[var(--bg-inset)] py-1.5 px-2"
                  style={{
                    border: titleIdx === i ? '1px solid var(--ink)' : '1px solid transparent',
                  }}
                >
                  <input
                    type="radio"
                    name="ai-title"
                    checked={titleIdx === i}
                    onChange={() => {
                      setTitleIdx(i);
                      if (proposal && !editingTitle) {
                        setEditedTitle(proposal.title);
                      }
                    }}
                    className="sr-only"
                    aria-label={`Use title: ${proposal?.title ?? `option ${i + 1}`}`}
                  />
                  <span
                    aria-hidden="true"
                    className="inline-block flex-shrink-0"
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: titleIdx === i ? 'var(--ink)' : 'var(--border-strong)',
                      marginTop: 6,
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    {proposal ? (
                      <>
                        <p
                          className="italic text-[var(--text-primary)] truncate"
                          style={{
                            fontFamily:
                              'var(--font-display, "PP Editorial New", "Playfair Display", Georgia, serif)',
                            fontSize: '17px',
                            letterSpacing: '-0.01em',
                          }}
                        >
                          {proposal.title}
                        </p>
                        <p
                          className="text-[var(--text-tertiary)]"
                          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
                        >
                          {proposal.tagline}
                        </p>
                      </>
                    ) : (
                      <span className="block h-5 bg-[var(--bg-inset)] animate-pulse" />
                    )}
                  </div>
                </label>
              </li>
            );
          })}
        </ul>

        {/* Edit-in-place input */}
        <div className="mt-3">
          <label
            className="block text-[var(--text-tertiary)] uppercase mb-1"
            htmlFor="ai-title-edit"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '9px',
              letterSpacing: '0.08em',
            }}
          >
            Edit title
          </label>
          <input
            id="ai-title-edit"
            type="text"
            value={editedTitle}
            onChange={(e) => {
              setEditedTitle(e.target.value);
              setEditingTitle(true);
            }}
            placeholder="Untitled"
            className="w-full bg-transparent px-3 py-2 text-[var(--text-primary)] focus:outline-none"
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              border: '1px solid var(--border-strong)',
            }}
          />
        </div>
      </fieldset>

      {/* Cover proposals */}
      <fieldset className="mb-5">
        <legend
          className="text-[var(--text-tertiary)] uppercase mb-2"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', letterSpacing: '0.08em' }}
        >
          Cover
        </legend>
        <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Cover proposals">
          {(proposals?.covers ?? Array.from({ length: 3 })).map((c, i) => {
            const cover = (c as CoverProposal | undefined) ?? null;
            return (
              <button
                key={i}
                type="button"
                role="radio"
                aria-checked={coverIdx === i}
                onClick={() => setCoverIdx(i)}
                className="block group focus:outline-none"
                aria-label={`Use cover ${i + 1}`}
              >
                <div
                  className="relative aspect-square"
                  style={{
                    border:
                      coverIdx === i ? '2px solid var(--ink)' : '1px solid var(--border-strong)',
                    transition: 'border 120ms',
                  }}
                >
                  {cover ? (
                    <CoverPreview cover={cover} />
                  ) : (
                    <div className="absolute inset-0 bg-[var(--bg-inset)] animate-pulse" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Accept */}
      <div className="flex items-center justify-between gap-3">
        <p
          className="text-[var(--text-tertiary)]"
          style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}
        >
          {error ? `${error} — using fallback` : 'One click to accept.'}
        </p>
        <button
          type="button"
          onClick={() => {
            const cover = proposals?.covers[coverIdx];
            if (!cover) return;
            onAccept({
              title: editedTitle.trim() || 'Untitled',
              cover,
            });
          }}
          disabled={!proposals?.covers[coverIdx] || !editedTitle.trim()}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--ink)] text-[var(--paper)] disabled:opacity-40"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          <Sparkles size={12} aria-hidden="true" />
          Accept
        </button>
      </div>
    </motion.section>
  );
}

// ---------------------------------------------------------------------------
// Cover preview — image cover renders the URL; procedural renders SVG
// ---------------------------------------------------------------------------

function CoverPreview({ cover }: { cover: CoverProposal }): ReactNode {
  if (cover.kind === 'image') {
    return (
      <img
        src={cover.url}
        alt="Generated cover"
        className="absolute inset-0 w-full h-full object-cover"
        loading="lazy"
      />
    );
  }
  return <ProceduralCover spec={cover} />;
}

function ProceduralCover({
  spec,
}: {
  spec: Extract<CoverProposal, { kind: 'procedural' }>;
}): ReactNode {
  const [bg, mid, fg] = spec.palette;
  const dot = spec.halftone === 'tight' ? 4 : spec.halftone === 'medium' ? 7 : 11;

  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label={`${spec.composition} composition in ${bg}, ${mid}, ${fg}`}
    >
      <title>{`Procedural cover · ${spec.composition} · ${spec.halftone} dots`}</title>
      {/* Background */}
      <rect width="100" height="100" fill={bg} />

      {/* Composition shape */}
      {spec.composition === 'crescent' && (
        <>
          <circle cx="70" cy="40" r="34" fill={mid} />
          <circle cx="82" cy="32" r="32" fill={bg} />
        </>
      )}
      {spec.composition === 'split' && (
        <>
          <rect x="0" y="0" width="50" height="100" fill={mid} />
          <rect x="50" y="50" width="50" height="50" fill={fg} />
        </>
      )}
      {spec.composition === 'orb' && (
        <>
          <circle cx="50" cy="58" r="28" fill={mid} />
          <circle cx="38" cy="48" r="6" fill={fg} opacity="0.7" />
        </>
      )}
      {spec.composition === 'stack' && (
        <>
          <rect x="6" y="62" width="88" height="6" fill={fg} />
          <rect x="6" y="72" width="60" height="6" fill={fg} />
          <rect x="6" y="82" width="40" height="6" fill={mid} />
          <rect x="6" y="14" width="88" height="40" fill={mid} />
        </>
      )}

      {/* Halftone overlay */}
      <defs>
        <pattern
          id={`halftone-${spec.halftone}-${spec.composition}`}
          x="0"
          y="0"
          width={dot}
          height={dot}
          patternUnits="userSpaceOnUse"
        >
          <circle cx={dot / 2} cy={dot / 2} r={dot / 4} fill={fg} opacity="0.18" />
        </pattern>
      </defs>
      <rect width="100" height="100" fill={`url(#halftone-${spec.halftone}-${spec.composition})`} />
    </svg>
  );
}

export default AICoverPicker;
