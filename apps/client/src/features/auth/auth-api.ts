import {
  authSessionResponseSchema,
  learnerProfileSchema,
  type LoginRequest,
  type RegisterRequest,
  type UpdateLearnerProfileRequest,
} from '@sensai/contracts';
import { queryOptions } from '@tanstack/react-query';

import { ApiRequestError, apiRequest } from '../../lib/api';

export const sessionQueryOptions = queryOptions({
  queryKey: ['auth', 'session'],
  queryFn: async () => {
    try {
      const response = await apiRequest('/auth/session');
      return authSessionResponseSchema.parse(response);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
});

export function registerLearner(input: RegisterRequest) {
  return apiRequest(
    '/auth/register',
    { method: 'POST', body: JSON.stringify(input) },
    authSessionResponseSchema.parse,
  );
}

export function loginLearner(input: LoginRequest) {
  return apiRequest(
    '/auth/login',
    { method: 'POST', body: JSON.stringify(input) },
    authSessionResponseSchema.parse,
  );
}

export function logoutLearner() {
  return apiRequest<void>('/auth/logout', { method: 'POST' });
}

export async function updateLearnerProfile(input: UpdateLearnerProfileRequest) {
  const response = await apiRequest('/learners/me', {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return learnerProfileSchema.parse(
    typeof response === 'object' && response !== null && 'learner' in response
      ? response.learner
      : response,
  );
}
