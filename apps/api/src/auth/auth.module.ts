import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AuthController } from './auth.controller.js';
import { LEARNER_MODEL, LearnerSchema, SESSION_MODEL, SessionSchema } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import { LearnerController } from './learner.controller.js';
import { SessionAuthGuard } from './session.guard.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: LEARNER_MODEL, schema: LearnerSchema },
      { name: SESSION_MODEL, schema: SessionSchema },
    ]),
  ],
  controllers: [AuthController, LearnerController],
  providers: [AuthService, SessionAuthGuard],
  exports: [AuthService],
})
export class AuthModule {}
