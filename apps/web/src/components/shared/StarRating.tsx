import { Star } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../utils/cn';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  color?: string;
  readonly?: boolean;
  ariaLabel?: string;
}

export function StarRating({
  value,
  onChange,
  size = 16,
  color = '#fbbf24',
  readonly = false,
  ariaLabel = 'Rating',
}: StarRatingProps) {
  const [hover, setHover] = useState<number>(0);
  const display = hover > 0 ? hover : value;

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role="radiogroup"
      aria-label={ariaLabel}
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= display;
        return (
          <button
            key={n}
            type="button"
            disabled={readonly}
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n === 1 ? '' : 's'}`}
            onMouseEnter={() => !readonly && setHover(n)}
            onClick={(e) => {
              e.stopPropagation();
              if (readonly || !onChange) return;
              // Tapping the existing rating clears it.
              onChange(value === n ? 0 : n);
            }}
            className={cn(
              'transition-transform',
              !readonly && 'hover:scale-110 cursor-pointer',
              readonly && 'cursor-default',
            )}
          >
            <Star
              size={size}
              strokeWidth={1.5}
              className="transition-colors"
              style={{
                color: filled ? color : 'var(--text-tertiary)',
                fill: filled ? color : 'transparent',
              }}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}
