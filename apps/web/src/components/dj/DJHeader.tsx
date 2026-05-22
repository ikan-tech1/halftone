/**
 * DJHeader — magazine masthead for /dj.
 *
 * HALFTONE_SPEC.md §4.7 — header carries the editorial DJ name in display
 * italic, the mono "POWERED BY OWL ALPHA · OPENROUTER" trust line, and the
 * voice toggle. Sits inside the route container (no chrome — TopNav handles
 * primary navigation).
 *
 * Brand:
 *   - DJ name: display italic, clamp(40px, 6vw, 64px)
 *   - Trust line: mono caption, 10px, 0.08em tracking, uppercase
 *   - Voice toggle: small icon button, lives on the trust line (NOT floating
 *     in the corner) so it never collides with the hero. Spec §3.8 forbids
 *     floating chrome that overlaps editorial type.
 */

import { Volume2, VolumeX } from 'lucide-react';
import { isBrowserTTSSupported } from '../../utils/dj-tts';

interface DJHeaderProps {
  /** True when the DJ should auto-speak each new message. */
  voiceOn: boolean;
  /** Toggle handler — wired to the dj store + speech synth cancel. */
  onToggleVoice: () => void;
}

export function DJHeader({ voiceOn, onToggleVoice }: DJHeaderProps) {
  const ttsSupported = isBrowserTTSSupported();

  return (
    <header className="px-6 pt-10 pb-6" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="max-w-[760px] mx-auto">
        <h1
          className="italic leading-[0.95] tracking-[-0.02em]"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(40px, 6vw, 64px)',
            color: 'var(--text-primary)',
          }}
        >
          The DJ
        </h1>
        <div className="mt-3 flex items-center flex-wrap gap-x-4 gap-y-2">
          <p
            className="uppercase"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.08em',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Powered by Owl Alpha · OpenRouter
          </p>
          {ttsSupported && (
            <button
              type="button"
              onClick={onToggleVoice}
              aria-pressed={voiceOn}
              aria-label={voiceOn ? 'Mute the DJ voice' : 'Unmute the DJ voice'}
              className="inline-flex items-center gap-1.5 px-2 py-1 transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              style={{
                border: '1px solid var(--border-strong)',
                color: voiceOn ? 'var(--ink)' : 'var(--text-secondary)',
                background: voiceOn ? 'var(--acid-lime)' : 'transparent',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                transitionDuration: '120ms',
                transitionTimingFunction: 'var(--ease-poster)',
              }}
            >
              {voiceOn ? (
                <Volume2 size={11} aria-hidden="true" />
              ) : (
                <VolumeX size={11} aria-hidden="true" />
              )}
              {voiceOn ? 'Voice on' : 'Voice off'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
