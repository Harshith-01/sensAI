import type { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { parseHealthResponse } from '@sensai/contracts';
import request from 'supertest';

import { RequestIdMiddleware } from '../src/common/request-id.middleware.js';
import { HealthController } from '../src/health/health.controller.js';
import { HealthService } from '../src/health/health.service.js';

describe('Health API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        HealthService,
        {
          provide: getConnectionToken(),
          useValue: { readyState: 1 },
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.use(new RequestIdMiddleware().use);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns a validated health payload and request id', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);

    expect(parseHealthResponse(response.body)).toMatchObject({
      status: 'ok',
      service: 'sensai-api',
      database: 'connected',
    });
    expect(response.headers['x-request-id']).toEqual(expect.any(String));
  });
});
