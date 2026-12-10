import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { type LearnerProfile, updateLearnerProfileRequestSchema } from '@sensai/contracts';

import { parseBody } from '../common/parse-body.js';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AuthService } from './auth.service.js';
import { type AuthenticatedRequest, SessionAuthGuard } from './session.guard.js';

@Controller('learners')
@UseGuards(SessionAuthGuard)
export class LearnerController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  getProfile(@Req() request: AuthenticatedRequest): Promise<{ learner: LearnerProfile }> {
    return Promise.resolve({ learner: request.learner });
  }

  @Patch('me')
  async updateProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: unknown,
  ): Promise<{ learner: LearnerProfile }> {
    const input = parseBody(updateLearnerProfileRequestSchema, body);
    return { learner: await this.authService.updateProfile(request.learnerId, input) };
  }
}
