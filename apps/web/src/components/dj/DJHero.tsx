/**
 * DJHero — first-visit / empty-state composition for /dj.
 *
 * HALFTONE_SPEC.md §4.7 first-visit state:
 *   - Editorial italic "Hi. I'm The DJ."
 *   - 4 starter chips that send as new prompts
 *
 * Sits inside the scroll container so it scrolls away as soon as the
 * conversation begins. No separate loading state — the catalog hook
 * preloads; if it lags we show the hero anyway and chips just work.
 */

import { motion } from 'framer-motion';

const STARTER_PROMPTS = [
  'Recommend me ambient for tonight',
  'What should I play right now',
  'Make me a playlist for studying',
  'Tell me about a deep cut',
];

interface DJHeroProps {
  onChip: (prompt: string) => void;
}

export function DJHero({ onChip }: DJHeroProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.52, ease: [0.16, 1.04, 0.32, 1.02] }}
      className="max-w-[640px] mx-auto pt-12 pb-8"
    >
      <p
        className="uppercase mb-6"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10px',
          letterSpacing: '0.12em',
          color: 'var(--ochre)',
        }}
      >
        Issue 01 · Side A · Now spinning
      </p>
      <h2
        className="italic mb-6"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(48px, 8vw, 96px)',
          lineHeight: 0.95,
          letterSpacing: '-0.02em',
          color: 'var(--text-primary)',
        }}
      >
        Hi. I’m The DJ.
      </h2>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: '17px',
          lineHeight: 1.55,
          color: 'var(--text-secondary)',
          maxWidth: '52ch',
        }}
      >
        Tell me what room you’re in, what era you’re hunting, what mood you need to break. I listen,
        I queue, I tell you why. No labels. No paid promotion. Your taste, sharpened.
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onChip(prompt)}
            className="text-left p-4 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
            style={{
              border: '1px solid var(--ink)',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              fontSize: '15px',
              lineHeight: 1.4,
              transition: 'background 120ms var(--ease-poster), color 120ms var(--ease-poster)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = 'var(--paper)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
            onFocus={(e) => {
              e.currentTarget.style.background = 'var(--ink)';
              e.currentTarget.style.color = 'var(--paper)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
          >
            <span
              className="block uppercase mb-2"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '9px',
                letterSpacing: '0.12em',
                color: 'inherit',
                opacity: 0.6,
              }}
            >
              Start a thread
            </span>
            <span
              className="italic"
              style={{ fontFamily: 'var(--font-display)', fontSize: '20px', lineHeight: 1.2 }}
            >
              {prompt}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
