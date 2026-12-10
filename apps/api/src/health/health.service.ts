import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { HealthResponse } from '@sensai/contracts';
import type { Connection } from 'mongoose';

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  getHealth(): HealthResponse {
    if (this.connection.readyState !== 1) {
      throw new ServiceUnavailableException('MongoDB is not ready.');
    }

    return {
      status: 'ok',
      service: 'sensai-api',
      database: 'connected',
      timestamp: new Date().toISOString(),
    };
  }
}
