import { describe, expect, it } from 'vitest';

import {
  apiErrorSchema,
  parseAppConfig,
  parseHealthResponse,
  registerRequestSchema,
  updateLearnerProfileRequestSchema,
} from './index';

describe('shared contracts', () => {
  it('accepts a valid public app configuration', () => {
    expect(
      parseAppConfig({
        apiBaseUrl: 'http://localhost:3001',
        environment: 'development',
        features: {},
      }),
    ).toEqual({
      apiBaseUrl: 'http://localhost:3001',
      environment: 'development',
      features: {},
    });
  });

  it('rejects an invalid public API URL', () => {
    expect(() =>
      parseAppConfig({
        apiBaseUrl: 'not-a-url',
        environment: 'development',
        features: {},
      }),
    ).toThrow();
  });

  it('validates the health response and API error shapes', () => {
    expect(
      parseHealthResponse({
        status: 'ok',
        service: 'sensai-api',
        database: 'connected',
        timestamp: '2026-12-09T12:00:00.000Z',
      }),
    ).toHaveProperty('status', 'ok');

    expect(
      apiErrorSchema.safeParse({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'The request is invalid.',
        },
      }).success,
    ).toBe(true);
  });

  it('normalizes registration email and validates learning preferences', () => {
    expect(
      registerRequestSchema.parse({
        email: ' LEARNER@EXAMPLE.COM ',
        password: 'long-enough-password',
        displayName: '  Learner  ',
      }),
    ).toEqual({
      email: 'learner@example.com',
      password: 'long-enough-password',
      displayName: 'Learner',
    });

    expect(
      updateLearnerProfileRequestSchema.safeParse({
        displayName: 'Learner',
        targetLevel: 'N5',
        dailyGoalMinutes: 4,
      }).success,
    ).toBe(false);
  });
});
