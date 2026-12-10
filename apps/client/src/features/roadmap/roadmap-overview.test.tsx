import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { RoadmapOverview } from './roadmap-overview';

describe('RoadmapOverview', () => {
  it('switches between spacious and compact roadmap cards', async () => {
    const user = userEvent.setup();
    render(<RoadmapOverview />);

    expect(screen.getByRole('heading', { name: /focused path/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /compact cards/i }));
    expect(screen.getByRole('button', { name: /spacious cards/i })).toBeInTheDocument();
  });
});
