import { AlertTriangle, RotateCw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary] Caught error:', error, info);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = (): void => {
    if (typeof window !== 'undefined') window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    const message = this.state.error?.message ?? 'Something went sideways.';

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="fixed inset-0 z-[9999] flex items-center justify-center px-6"
        style={{ background: 'var(--bg-primary)' }}
      >
        <div
          className="glass-surface max-w-md w-full rounded-[var(--radius-lg)] p-8 text-center border border-[var(--border-strong)]"
          style={{ background: 'rgba(20, 8, 8, 0.92)' }}
        >
          <div
            className="mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center"
            style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
            }}
            aria-hidden="true"
          >
            <AlertTriangle size={24} className="text-[var(--accent-red)]" />
          </div>
          <h2 className="font-display text-xl text-[var(--text-primary)] mb-2">Something broke</h2>
          <p className="text-sm text-[var(--text-secondary)] mb-1">
            The player ran into an unexpected error. Your saved stations and history are safe.
          </p>
          <p className="text-[11px] text-[var(--text-tertiary)] font-mono mb-6 break-words">
            {message}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[var(--accent-purple)] text-white text-sm font-medium hover:opacity-90 transition-opacity min-h-[44px] min-w-[44px]"
            >
              <RotateCw size={14} aria-hidden="true" />
              Try again
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center px-4 py-2.5 rounded-full border border-[var(--border-strong)] text-[var(--text-primary)] text-sm hover:bg-[var(--bg-surface-hover)] transition-colors min-h-[44px] min-w-[44px]"
            >
              Reload app
            </button>
          </div>
        </div>
      </div>
    );
  }
}
