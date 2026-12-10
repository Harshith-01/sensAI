import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { vi } from 'vitest';

import { AuthService } from '../src/auth/auth.service.js';
import { SessionAuthGuard } from '../src/auth/session.guard.js';
import { ContentController } from '../src/content/content.controller.js';
import { ContentService } from '../src/content/content.service.js';

const learner = {
  id: '507f1f77bcf86cd799439011',
  email: 'learner@example.com',
  displayName: 'Learner',
  targetLevel: 'N5',
  dailyGoalMinutes: 20,
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
} as const;

describe('Content API (e2e)', () => {
  let app: INestApplication;
  const listVocabulary = vi.fn();

  beforeAll(async () => {
    listVocabulary.mockResolvedValue({
      items: [
        {
          id: 'n5-1000320',
          sourceId: '1000320',
          level: 'N5',
          kana: 'あそこ',
          kanji: null,
          meaning: 'over there',
        },
      ],
      total: 75,
      attribution: {
        name: 'Waller JLPT list via stephenmk/yomitan-jlpt-vocab',
        url: 'https://github.com/stephenmk/yomitan-jlpt-vocab',
        licence: 'CC BY-SA 4.0',
        labelBasis: 'waller-unofficial',
      },
    });
    const module = await Test.createTestingModule({
      controllers: [ContentController],
      providers: [
        SessionAuthGuard,
        { provide: ContentService, useValue: { listVocabulary } },
        { provide: AuthService, useValue: { getSession: vi.fn().mockResolvedValue({ learner }) } },
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns licensed N5 vocabulary to an authenticated learner', async () => {
    const response = await request(app.getHttpServer())
      .get('/learning/vocabulary?level=N5&limit=10')
      .set('Cookie', 'sensai_session=session-token')
      .expect(200);

    expect(response.body.total).toBe(75);
    expect(response.body.attribution.labelBasis).toBe('waller-unofficial');
    expect(listVocabulary).toHaveBeenCalledWith({ level: 'N5', limit: 10 });
  });

  it('rejects vocabulary access without a learner session', async () => {
    await request(app.getHttpServer()).get('/learning/vocabulary').expect(401);
  });
});
