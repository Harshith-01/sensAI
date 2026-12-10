import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { vi } from 'vitest';

import { AuthController } from '../src/auth/auth.controller.js';
import { AuthService } from '../src/auth/auth.service.js';
import { LearnerController } from '../src/auth/learner.controller.js';
import { SessionAuthGuard } from '../src/auth/session.guard.js';

const learner = {
  id: '507f1f77bcf86cd799439011',
  email: 'learner@example.com',
  displayName: 'Learner',
  targetLevel: 'N5',
  dailyGoalMinutes: 20,
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
} as const;

describe('Auth API (e2e)', () => {
  let app: INestApplication;
  const authService = {
    register: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    revokeSession: vi.fn(),
    getSession: vi.fn(),
    updateProfile: vi.fn(),
  };

  beforeAll(async () => {
    authService.register.mockResolvedValue({
      learner: {
        _id: { toString: () => learner.id },
        email: learner.email,
        displayName: learner.displayName,
        targetLevel: learner.targetLevel,
        dailyGoalMinutes: learner.dailyGoalMinutes,
        createdAt: new Date(learner.createdAt),
        updatedAt: new Date(learner.updatedAt),
      },
      session: {
        token: 'session-token',
        expiresAt: new Date('2026-12-17T00:00:00.000Z'),
      },
    });
    authService.getSession.mockResolvedValue({ learner });
    authService.updateProfile.mockResolvedValue({ ...learner, displayName: 'Updated learner' });

    const module = await Test.createTestingModule({
      controllers: [AuthController, LearnerController],
      providers: [SessionAuthGuard, { provide: AuthService, useValue: authService }],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers a learner and issues an HTTP-only session cookie', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: ' LEARNER@EXAMPLE.COM ',
        password: 'long-enough-password',
        displayName: ' Learner ',
      })
      .expect(201);

    expect(response.body).toEqual({ learner });
    const cookie = response.headers['set-cookie']?.[0];
    expect(cookie).toContain('sensai_session=session-token');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');
    expect(authService.register).toHaveBeenCalledWith({
      email: 'learner@example.com',
      password: 'long-enough-password',
      displayName: 'Learner',
    });
  });

  it('uses the session cookie to protect and update the learner profile', async () => {
    const response = await request(app.getHttpServer())
      .patch('/learners/me')
      .set('Cookie', 'sensai_session=session-token')
      .send({ displayName: 'Updated learner', targetLevel: 'N5', dailyGoalMinutes: 30 })
      .expect(200);

    expect(response.body.learner.displayName).toBe('Updated learner');
    expect(authService.updateProfile).toHaveBeenCalledWith(learner.id, {
      displayName: 'Updated learner',
      targetLevel: 'N5',
      dailyGoalMinutes: 30,
    });
  });

  it('rejects learner profile access without a session', async () => {
    await request(app.getHttpServer()).get('/learners/me').expect(401);
  });
});
