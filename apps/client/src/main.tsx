import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { RouterProvider } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { loadAppConfig } from './config/app-config';
import { queryClient } from './lib/query-client';
import { router } from './router';
import './styles.css';

const root = createRoot(document.getElementById('root')!);
async function start(): Promise<void> {
  try {
    await loadAppConfig();
    root.render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </StrictMode>,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown configuration error.';
    root.render(
      <main className="grid min-h-screen place-items-center bg-slate-950 px-6 text-slate-100">
        <div className="max-w-lg rounded-2xl border border-rose-400/30 bg-rose-400/10 p-6">
          <h1 className="text-xl font-semibold">Configuration error</h1>
          <p className="mt-2 text-slate-300">
            The application cannot start without valid public configuration.
          </p>
          <pre className="mt-4 whitespace-pre-wrap text-sm text-rose-200">{message}</pre>
        </div>
      </main>,
    );
  }
}

void start();
