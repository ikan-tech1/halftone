/**
 * @halftone/util — shared hooks, formatters, and utilities.
 * Consumed by apps/web, apps/desktop, and (future) apps/mobile.
 */

// Platform hooks
export { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
export { useMediaSession } from './hooks/useMediaSession';
export { useTauriIntegration } from './hooks/useTauriIntegration';
export { useSwipe } from './hooks/useSwipe';
export { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
export { useDebouncedValue } from './hooks/useDebouncedValue';
export { useDesktopNotifications } from './hooks/useDesktopNotifications';
export { useNotifications } from './hooks/useNotifications';
export { useOnlineStatus } from './hooks/useOnlineStatus';
export { useNetworkRecovery } from './hooks/useNetworkRecovery';
export { useConnectionQuality } from './hooks/useConnectionQuality';
