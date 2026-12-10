import { apiErrorSchema } from '@sensai/contracts';

import { getAppConfig } from '../config/app-config';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
  parseResponse: (value: unknown) => T = (value) => value as T,
): Promise<T> {
  const response = await fetch(`${getAppConfig().apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'content-type': 'application/json',
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(await response.json().catch(() => undefined));
    throw new ApiRequestError(
      response.status,
      parsed.success ? parsed.data.error.message : `Request failed (${response.status}).`,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return parseResponse(await response.json());
}
