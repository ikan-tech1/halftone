/**
 * `CommandPalette` — Cmd-K palette.
 *
 * Per VISION §design ethos #3: "AI is a verb, not a tab." The palette accepts
 * both literal queries ("nala sinephro") and prompts ("more like this but
 * faster"). The component itself is a styled, accessible combobox built on
 * Radix Dialog; consumer wires search + AI routing.
 *
 * Per the manifesto: hard edges, paper-on-paper. PP Editorial New italic on
 * the input is *off* — that face is reserved for hero. Body face here.
 */

import * as RadixDialog from '@radix-ui/react-dialog';
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '../utils/cn.ts';

export interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Placeholder for the input. */
  placeholder?: string;
  /** Optional mono caption above the results (e.g. 'TRY: "ambient for rain"'). */
  hint?: string;
  /** Items — a list of <CommandItem>. Consumers filter externally. */
  children?: ReactNode;
  /** Called when the user types. */
  onQueryChange?: (q: string) => void;
  /** Called when the user submits (Enter, no item selected). Often → AI route. */
  onSubmit?: (q: string) => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  placeholder = 'Search or ask.',
  hint,
  children,
  onQueryChange,
  onSubmit,
}: CommandPaletteProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
    if (!open) setValue('');
  }, [open]);

  const handleKey = (e: KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit?.(value);
    }
  };

  return (
    <RadixDialog.Root open={open} onOpenChange={onOpenChange}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay
          className="fixed inset-0 z-[var(--ht-z-overlay)]"
          style={{ background: 'color-mix(in oklab, var(--ht-ink) 55%, transparent)' }}
        />
        <RadixDialog.Content
          className={cn(
            'fixed left-1/2 top-[12vh] -translate-x-1/2 z-[var(--ht-z-command-palette)]',
            'w-[92vw] max-w-[680px]',
            'bg-surface text-text border border-rule-strong shadow-sheet',
            'rounded-card overflow-hidden',
          )}
        >
          <RadixDialog.Title className="sr-only">Command palette</RadixDialog.Title>
          <div className="flex items-center gap-3 px-5 py-4 border-b border-rule">
            <span aria-hidden className="text-text-muted">
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
                <circle
                  cx="8.5"
                  cy="8.5"
                  r="5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                />
                <path
                  d="M12.5 12.5L17 17"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="square"
                />
              </svg>
            </span>
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                onQueryChange?.(e.target.value);
              }}
              onKeyDown={handleKey}
              placeholder={placeholder}
              className={cn(
                'flex-1 min-w-0 bg-transparent outline-none',
                'font-body text-body-lg text-text placeholder:text-text-muted',
              )}
              aria-label="Search or ask Halftone"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd
              className={cn(
                'font-mono text-micro tracking-loose px-2 py-1',
                'rounded-sharp border border-rule text-text-muted',
              )}
            >
              ESC
            </kbd>
          </div>
          {hint && (
            <div className="font-mono text-micro uppercase tracking-loose text-text-muted px-5 pt-3">
              {hint}
            </div>
          )}
          <div className="max-h-[60vh] overflow-y-auto p-2">{children}</div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export interface CommandItemProps {
  /** Group/category label rendered as mono micro. */
  group?: string;
  /** Visible label. */
  label: string;
  /** Optional secondary caption. */
  caption?: string;
  /** Optional leading icon or thumbnail. */
  icon?: ReactNode;
  /** Optional trailing shortcut hint (e.g. `Cmd+P`). */
  shortcut?: string;
  onSelect?: () => void;
  /** Active visually (e.g. while highlighted by arrow keys — consumer-managed). */
  active?: boolean;
}

export function CommandItem({
  label,
  caption,
  icon,
  shortcut,
  onSelect,
  active,
}: CommandItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-3 px-3 py-2 text-left',
        'rounded-sharp font-body text-body text-text',
        active ? 'bg-surface-sunk' : 'hover:bg-surface-sunk',
        'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2',
      )}
    >
      {icon && (
        <span aria-hidden className="shrink-0 text-text-muted">
          {icon}
        </span>
      )}
      <span className="flex-1 min-w-0 flex flex-col">
        <span className="truncate">{label}</span>
        {caption && (
          <span className="font-mono text-caption text-text-muted truncate">{caption}</span>
        )}
      </span>
      {shortcut && (
        <kbd className="font-mono text-micro tracking-loose px-2 py-1 rounded-sharp border border-rule text-text-muted">
          {shortcut}
        </kbd>
      )}
    </button>
  );
}

export function CommandGroupHeader({ children }: { children: ReactNode }) {
  return (
    <div className="font-mono text-micro uppercase tracking-[0.08em] text-text-muted px-3 py-2 mt-2 first:mt-0">
      {children}
    </div>
  );
}
