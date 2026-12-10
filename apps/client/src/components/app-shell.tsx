import { type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { Code2, Compass } from 'lucide-react';

import { logoutLearner, sessionQueryOptions } from '../features/auth/auth-api';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const session = useQuery(sessionQueryOptions);
  const logout = useMutation({
    mutationFn: logoutLearner,
    onSuccess: async () => {
      queryClient.setQueryData(['auth', 'session'], null);
      await navigate({ to: '/' });
    },
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link className="flex items-center gap-2 font-semibold" to="/">
            <Compass aria-hidden="true" className="size-5 text-indigo-400" />
            sensAI
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            {session.data ? (
              <>
                <Link className="text-slate-300 hover:text-white" to="/profile">
                  {session.data.learner.displayName}
                </Link>
                <button
                  className="text-slate-400 hover:text-white"
                  type="button"
                  onClick={() => logout.mutate()}
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link className="text-slate-400 hover:text-white" to="/login">
                  Sign in
                </Link>
                <Link className="text-indigo-300 hover:text-indigo-200" to="/register">
                  Get started
                </Link>
              </>
            )}
            <a
              className="text-slate-400 transition hover:text-white"
              href="https://github.com/Harshith-01/sensAI"
              aria-label="sensAI on GitHub"
            >
              <Code2 aria-hidden="true" className="size-5" />
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-12">{children}</main>
    </div>
  );
}
