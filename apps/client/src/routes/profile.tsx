import { createFileRoute, redirect } from '@tanstack/react-router';

import { sessionQueryOptions } from '../features/auth/auth-api';
import { ProfilePage } from '../features/auth/profile-page';
import { queryClient } from '../lib/query-client';

export const Route = createFileRoute('/profile')({
  beforeLoad: async () => {
    const session = await queryClient.fetchQuery(sessionQueryOptions);
    if (!session) {
      throw redirect({ to: '/login' });
    }
  },
  component: ProfilePage,
});
