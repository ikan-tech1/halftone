/**
 * React Router v7 configuration for Halftone web app.
 * All routes render inside RootLayout which keeps the app shell persistent.
 */

import { Suspense, lazy } from 'react';
import { Navigate, createBrowserRouter } from 'react-router-dom';
import RootLayout from './routes/layout';

// Eagerly loaded routes (small, critical path)
import HomeRoute from './routes/home';

// Lazy-loaded routes (code split by route)
const SearchRoute = lazy(() => import('./routes/search'));
const LibraryRoute = lazy(() => import('./routes/library'));
const PlaylistDetailRoute = lazy(() => import('./routes/library/playlists.$id'));
const AlbumDetailRoute = lazy(() => import('./routes/library/albums.$id'));
const ArtistDetailRoute = lazy(() => import('./routes/library/artists.$id'));
const NowPlayingRoute = lazy(() => import('./routes/now-playing'));
const AdventuresRoute = lazy(() => import('./routes/adventures'));
const DJRoute = lazy(() => import('./routes/dj'));
const ConcertsRoute = lazy(() => import('./routes/concerts'));

// _demo routes (fullscreen, no app shell)
const DemoVizRoute = lazy(() => import('./routes/_demo/viz'));
// Team 6 smoke routes — acceptance gates #1, #3, #6, #7
const DemoAppleRoute = lazy(() => import('./routes/_demo/apple'));
const DemoArchiveRoute = lazy(() => import('./routes/_demo/archive'));
const DemoSpotifyRoute = lazy(() => import('./routes/_demo/spotify'));
const DemoSearchRoute = lazy(() => import('./routes/_demo/search'));

// Settings — layout + sub-pages
const SettingsLayout = lazy(() => import('./routes/settings/layout'));
const SettingsIndex = lazy(() => import('./routes/settings/index'));
const SettingsSourcesRoute = lazy(() => import('./routes/settings/sources'));
const SettingsAudioRoute = lazy(() => import('./routes/settings/audio'));
const SettingsVisualizerRoute = lazy(() => import('./routes/settings/visualizer'));
const SettingsDJRoute = lazy(() => import('./routes/settings/dj'));
const SettingsNotificationsRoute = lazy(() => import('./routes/settings/notifications'));
const SettingsAccountRoute = lazy(() => import('./routes/settings/account'));
const SettingsPrivacyRoute = lazy(() => import('./routes/settings/privacy'));
const SettingsAboutRoute = lazy(() => import('./routes/settings/about'));
const SettingsStorageRoute = lazy(() => import('./routes/settings/storage'));

// Shared suspense fallback — blank paper canvas while route loads
function RouteFallback() {
  return (
    <div
      className="flex-1 flex items-center justify-center"
      style={{ background: 'var(--bg-primary)' }}
      aria-label="Loading"
    >
      <div
        className="w-6 h-6"
        style={{
          backgroundImage: 'radial-gradient(circle, var(--ink) 1.5px, transparent 1.5px)',
          backgroundSize: '8px 8px',
          animation: 'pulse 1.2s ease-in-out infinite',
        }}
        aria-hidden="true"
      />
    </div>
  );
}

function RouteWithSuspense({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<RouteFallback />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  // ── _demo routes: fullscreen, no app shell ──────────────────────────────
  {
    path: '_demo',
    children: [
      {
        path: 'viz',
        element: (
          <RouteWithSuspense>
            <DemoVizRoute />
          </RouteWithSuspense>
        ),
      },
      // Team 6 acceptance gate smoke routes
      {
        path: 'apple',
        element: (
          <RouteWithSuspense>
            <DemoAppleRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'archive',
        element: (
          <RouteWithSuspense>
            <DemoArchiveRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'spotify',
        element: (
          <RouteWithSuspense>
            <DemoSpotifyRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'search',
        element: (
          <RouteWithSuspense>
            <DemoSearchRoute />
          </RouteWithSuspense>
        ),
      },
    ],
  },
  // ── Main app shell ───────────────────────────────────────────────────────
  {
    path: '/',
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <HomeRoute />,
      },
      {
        path: 'search',
        element: (
          <RouteWithSuspense>
            <SearchRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'library',
        children: [
          {
            index: true,
            element: (
              <RouteWithSuspense>
                <LibraryRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'playlists/:id',
            element: (
              <RouteWithSuspense>
                <PlaylistDetailRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'albums/:id',
            element: (
              <RouteWithSuspense>
                <AlbumDetailRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'artists/:id',
            element: (
              <RouteWithSuspense>
                <ArtistDetailRoute />
              </RouteWithSuspense>
            ),
          },
          // Tab-as-route shortcuts: /library/history, /library/liked,
          // /library/local, /library/albums, /library/artists, /library/playlists
          // all open the Library route with the correct tab pre-selected.
          // Library route reads `useParams().tab` and uses it as the initial
          // activeTab. Per qa/live-functional/REPORT.md fail #2.
          {
            path: ':tab',
            element: (
              <RouteWithSuspense>
                <LibraryRoute />
              </RouteWithSuspense>
            ),
          },
        ],
      },
      {
        path: 'now-playing',
        element: (
          <RouteWithSuspense>
            <NowPlayingRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'adventures',
        element: (
          <RouteWithSuspense>
            <AdventuresRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'dj',
        element: (
          <RouteWithSuspense>
            <DJRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'concerts',
        element: (
          <RouteWithSuspense>
            <ConcertsRoute />
          </RouteWithSuspense>
        ),
      },
      {
        path: 'settings',
        element: (
          <RouteWithSuspense>
            <SettingsLayout />
          </RouteWithSuspense>
        ),
        children: [
          {
            index: true,
            element: (
              <RouteWithSuspense>
                <SettingsIndex />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'sources',
            element: (
              <RouteWithSuspense>
                <SettingsSourcesRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'audio',
            element: (
              <RouteWithSuspense>
                <SettingsAudioRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'visualizer',
            element: (
              <RouteWithSuspense>
                <SettingsVisualizerRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'dj',
            element: (
              <RouteWithSuspense>
                <SettingsDJRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'notifications',
            element: (
              <RouteWithSuspense>
                <SettingsNotificationsRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'account',
            element: (
              <RouteWithSuspense>
                <SettingsAccountRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'privacy',
            element: (
              <RouteWithSuspense>
                <SettingsPrivacyRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'about',
            element: (
              <RouteWithSuspense>
                <SettingsAboutRoute />
              </RouteWithSuspense>
            ),
          },
          {
            path: 'storage',
            element: (
              <RouteWithSuspense>
                <SettingsStorageRoute />
              </RouteWithSuspense>
            ),
          },
        ],
      },
      // Catch-all: redirect unknown paths to home
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);
