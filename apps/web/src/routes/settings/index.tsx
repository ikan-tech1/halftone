/**
 * Settings root — /settings
 * Redirects to /settings/sources by default.
 */

import { Navigate } from 'react-router-dom';

export default function SettingsIndexRoute() {
  return <Navigate to="/settings/sources" replace />;
}
