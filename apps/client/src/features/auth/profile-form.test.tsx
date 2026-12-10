import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

import { updateLearnerProfile } from './auth-api';
import { ProfileForm } from './profile-form';

vi.mock('./auth-api', () => ({ updateLearnerProfile: vi.fn() }));

describe('ProfileForm', () => {
  it('submits validated learner preferences', async () => {
    const user = userEvent.setup();
    const learner = {
      id: 'learner-1',
      email: 'learner@example.com',
      displayName: 'Learner',
      targetLevel: 'N5' as const,
      dailyGoalMinutes: 20,
      createdAt: '2026-12-10T00:00:00.000Z',
      updatedAt: '2026-12-10T00:00:00.000Z',
    };
    vi.mocked(updateLearnerProfile).mockResolvedValue({ ...learner, dailyGoalMinutes: 30 });

    render(
      <QueryClientProvider client={new QueryClient()}>
        <ProfileForm learner={learner} />
      </QueryClientProvider>,
    );

    await user.clear(screen.getByLabelText(/daily goal/i));
    await user.type(screen.getByLabelText(/daily goal/i), '30');
    await user.click(screen.getByRole('button', { name: /save preferences/i }));

    expect(updateLearnerProfile).toHaveBeenCalledWith(
      {
        displayName: 'Learner',
        targetLevel: 'N5',
        dailyGoalMinutes: 30,
      },
      expect.anything(),
    );
    expect(await screen.findByText(/preferences saved/i)).toBeInTheDocument();
  });
});
