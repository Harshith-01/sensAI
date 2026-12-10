import { createRootRoute, Outlet } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

import { AppShell } from '../components/app-shell';

export const Route = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
      <TanStackRouterDevtools />
    </AppShell>
  ),
});
