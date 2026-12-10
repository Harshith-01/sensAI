import { createFileRoute } from '@tanstack/react-router';

import { RoadmapOverview } from '../features/roadmap/roadmap-overview';

export const Route = createFileRoute('/')({
  component: RoadmapOverview,
});
