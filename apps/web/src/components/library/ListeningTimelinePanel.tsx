import { SidePanel } from '../shared/SidePanel';
import { ListeningTimeline } from './ListeningTimeline';

export function ListeningTimelinePanel() {
  return (
    <SidePanel
      id="timeline"
      title="Listening timeline"
      subtitle="Sessions across time"
      width="560px"
    >
      <div className="px-5 py-5">
        <ListeningTimeline />
      </div>
    </SidePanel>
  );
}
