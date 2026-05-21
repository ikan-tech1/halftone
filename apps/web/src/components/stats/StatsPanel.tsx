import { SidePanel } from '../shared/SidePanel';
import { StatsDashboard } from './StatsDashboard';

/** Side-panel wrapper around the listening stats dashboard. */
export function StatsPanel() {
  return (
    <SidePanel
      id="stats"
      title="Listening stats"
      subtitle="What you played this year."
      width="460px"
    >
      <StatsDashboard />
    </SidePanel>
  );
}
