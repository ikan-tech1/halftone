/**
 * @halftone/ui/layout — layout primitives.
 *
 * - AppShell — top-level web layout (NOT the Spotify sidebar+list+player)
 * - SidebarLayout (+ NavGroup, NavItem)
 * - BottomTabsLayout (+ BottomTab)
 * - FullBleedLayout — the one allowed grid break
 * - Container — page-width container
 * - Grid (+ GridItem) — responsive 4/8/12-col grid
 * - Stack — vertical or horizontal flex stack
 */

export { AppShell, type AppShellProps } from './AppShell.tsx';
export {
  SidebarLayout,
  type SidebarLayoutProps,
  NavGroup,
  type NavGroupProps,
  NavItem,
  type NavItemProps,
} from './SidebarLayout.tsx';
export {
  BottomTabsLayout,
  type BottomTabsLayoutProps,
  BottomTab,
  type BottomTabProps,
} from './BottomTabsLayout.tsx';
export { FullBleedLayout, type FullBleedLayoutProps } from './FullBleedLayout.tsx';
export { Container, type ContainerProps } from './Container.tsx';
export { Grid, type GridProps, GridItem, type GridItemProps } from './Grid.tsx';
export { Stack, type StackProps } from './Stack.tsx';
