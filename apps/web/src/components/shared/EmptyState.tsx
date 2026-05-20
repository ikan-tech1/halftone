import type { ReactNode } from 'react';

export type EmptyIllustration =
  | 'favorites'
  | 'history'
  | 'playlists'
  | 'search'
  | 'saved'
  | 'queue'
  | 'recordings'
  | 'generic';

interface EmptyStateProps {
  icon?: string;
  illustration?: EmptyIllustration;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  icon = '✦',
  illustration,
  title,
  description,
  action,
}: EmptyStateProps) {
  // If `illustration` isn't explicitly set, infer from the icon emoji so legacy
  // call sites still get the upgrade automatically.
  const resolved: EmptyIllustration = illustration ?? inferIllustration(icon) ?? 'generic';

  return (
    <div className="relative flex flex-col items-center justify-center px-6 py-20 text-center rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden min-h-[440px]">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 30% 25%, rgba(168, 85, 247, 0.20), transparent 55%), radial-gradient(circle at 75% 75%, rgba(6, 182, 212, 0.14), transparent 55%)',
        }}
      />
      <div
        className="relative mb-6 w-36 h-36 flex items-center justify-center animate-glow-pulse rounded-full"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.18), transparent 70%)',
        }}
      >
        <Illustration kind={resolved} fallbackIcon={icon} />
      </div>
      <p
        className="relative font-display text-2xl text-[var(--text-primary)] font-bold mb-3"
        style={{ letterSpacing: '-0.01em' }}
      >
        {title}
      </p>
      {description && (
        <p className="relative text-base text-[var(--text-secondary)] max-w-md leading-relaxed mb-7">
          {description}
        </p>
      )}
      {action && <div className="relative">{action}</div>}
    </div>
  );
}

function inferIllustration(icon: string): EmptyIllustration | null {
  switch (icon) {
    case '💜':
    case '❤':
    case '❤️':
      return 'favorites';
    case '⏱':
    case '⏱️':
    case '🕒':
      return 'history';
    case '🎶':
    case '🎵':
      return 'playlists';
    case '🔖':
      return 'saved';
    case '🔍':
      return 'search';
    case '🎙':
    case '🎙️':
      return 'recordings';
    default:
      return null;
  }
}

interface IllustrationProps {
  kind: EmptyIllustration;
  fallbackIcon: string;
}

function Illustration({ kind, fallbackIcon }: IllustrationProps) {
  const wrap = (children: ReactNode) => (
    <svg
      viewBox="0 0 120 120"
      width="112"
      height="112"
      className="animate-float-y drop-shadow-[0_8px_20px_rgba(168,85,247,0.18)]"
    >
      <defs>
        <linearGradient id="empty-grad-primary" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent-primary)" />
          <stop offset="100%" stopColor="var(--accent-secondary)" />
        </linearGradient>
        <linearGradient id="empty-grad-warm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent-pink)" />
          <stop offset="100%" stopColor="var(--accent-purple)" />
        </linearGradient>
        <radialGradient id="empty-grad-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.45" />
          <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#empty-grad-glow)" />
      {children}
    </svg>
  );

  switch (kind) {
    case 'favorites':
      return wrap(
        <g>
          <path
            d="M60 92 C 28 70, 24 50, 36 38 C 46 28, 56 34, 60 42 C 64 34, 74 28, 84 38 C 96 50, 92 70, 60 92 Z"
            fill="url(#empty-grad-warm)"
            opacity="0.92"
          />
          {/* Sparkle stars */}
          <g fill="var(--accent-yellow)">
            <Star cx={30} cy={36} size={3.6} />
            <Star cx={94} cy={42} size={2.8} />
            <Star cx={84} cy={20} size={4} />
            <Star cx={22} cy={64} size={2.4} />
          </g>
        </g>,
      );
    case 'history':
      return wrap(
        <g>
          {/* Clock */}
          <circle
            cx="50"
            cy="60"
            r="30"
            fill="none"
            stroke="url(#empty-grad-primary)"
            strokeWidth="3"
          />
          <circle cx="50" cy="60" r="3" fill="var(--accent-primary)" />
          <line
            x1="50"
            y1="60"
            x2="50"
            y2="40"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="50"
            y1="60"
            x2="64"
            y2="60"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Music notes */}
          <g fill="var(--accent-pink)">
            <circle cx="92" cy="48" r="4" />
            <rect x="95" y="32" width="2" height="18" rx="1" />
            <circle cx="86" cy="84" r="3.5" />
            <rect x="88.5" y="68" width="2" height="17" rx="1" />
            <path d="M97 32 L97 28 L106 26 L106 30 Z" fill="var(--accent-pink)" opacity="0.85" />
          </g>
        </g>,
      );
    case 'playlists':
      return wrap(
        <g>
          <rect
            x="22"
            y="34"
            width="68"
            height="6"
            rx="3"
            fill="url(#empty-grad-primary)"
            opacity="0.8"
          />
          <rect
            x="22"
            y="52"
            width="56"
            height="6"
            rx="3"
            fill="url(#empty-grad-primary)"
            opacity="0.6"
          />
          <rect
            x="22"
            y="70"
            width="44"
            height="6"
            rx="3"
            fill="url(#empty-grad-primary)"
            opacity="0.45"
          />
          {/* Plus button */}
          <circle cx="92" cy="84" r="14" fill="url(#empty-grad-warm)" />
          <line
            x1="92"
            y1="78"
            x2="92"
            y2="90"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <line
            x1="86"
            y1="84"
            x2="98"
            y2="84"
            stroke="#fff"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>,
      );
    case 'search':
      return wrap(
        <g>
          <circle
            cx="52"
            cy="52"
            r="22"
            fill="none"
            stroke="url(#empty-grad-primary)"
            strokeWidth="4"
          />
          <line
            x1="68"
            y1="68"
            x2="86"
            y2="86"
            stroke="url(#empty-grad-primary)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <text
            x="52"
            y="58"
            textAnchor="middle"
            fontFamily="JetBrains Mono, monospace"
            fontSize="22"
            fontWeight="700"
            fill="var(--accent-pink)"
          >
            ?
          </text>
        </g>,
      );
    case 'saved':
      return wrap(
        <g>
          <path d="M40 28 H80 V94 L60 80 L40 94 Z" fill="url(#empty-grad-primary)" opacity="0.92" />
          <circle cx="60" cy="50" r="6" fill="#fff" opacity="0.85" />
          <rect x="62" y="34" width="2.2" height="20" rx="1" fill="#fff" opacity="0.85" />
        </g>,
      );
    case 'queue':
      return wrap(
        <g>
          <rect
            x="22"
            y="32"
            width="78"
            height="8"
            rx="4"
            fill="url(#empty-grad-primary)"
            opacity="0.85"
          />
          <rect
            x="22"
            y="50"
            width="66"
            height="8"
            rx="4"
            fill="url(#empty-grad-primary)"
            opacity="0.6"
          />
          <rect
            x="22"
            y="68"
            width="54"
            height="8"
            rx="4"
            fill="url(#empty-grad-primary)"
            opacity="0.4"
          />
          <circle cx="92" cy="86" r="12" fill="url(#empty-grad-warm)" />
          <polygon points="89,80 89,92 99,86" fill="#fff" />
        </g>,
      );
    case 'recordings':
      return wrap(
        <g>
          <rect x="50" y="26" width="20" height="42" rx="10" fill="url(#empty-grad-warm)" />
          <line
            x1="34"
            y1="60"
            x2="86"
            y2="60"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path
            d="M40 60 a20 20 0 0 0 40 0"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="3"
          />
          <line
            x1="60"
            y1="80"
            x2="60"
            y2="92"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="48"
            y1="92"
            x2="72"
            y2="92"
            stroke="var(--accent-primary)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>,
      );
    case 'generic':
    default:
      return (
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] animate-float-y"
          aria-hidden="true"
        >
          {fallbackIcon}
        </div>
      );
  }
}

function Star({ cx, cy, size }: { cx: number; cy: number; size: number }) {
  const pts: string[] = [];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
    const inner = Math.PI / 5 + angle;
    pts.push(`${cx + Math.cos(angle) * size},${cy + Math.sin(angle) * size}`);
    pts.push(`${cx + Math.cos(inner) * size * 0.45},${cy + Math.sin(inner) * size * 0.45}`);
  }
  return <polygon points={pts.join(' ')} />;
}
