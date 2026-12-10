import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  type OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import {
  type AuthSessionResponse,
  type LearnerProfile,
  type LoginRequest,
  type RegisterRequest,
  type UpdateLearnerProfileRequest,
} from '@sensai/contracts';
import { createHash, randomBytes } from 'node:crypto';

import {
  type LearnerDocument,
  LEARNER_MODEL,
  type LearnerModel,
  SESSION_MODEL,
  type SessionModel,
} from './auth.schemas.js';
import { hashPassword, verifyPassword } from './password.js';

const sessionLifetimeMs = 1000 * 60 * 60 * 24 * 7;

interface SessionDetails {
  token: string;
  expiresAt: Date;
}

@Injectable()
export class AuthService implements OnModuleInit {
  constructor(
    @InjectModel(LEARNER_MODEL) private readonly learnerModel: LearnerModel,
    @InjectModel(SESSION_MODEL) private readonly sessionModel: SessionModel,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.learnerModel.init();
    await this.sessionModel.init();
  }

  async register(
    input: RegisterRequest,
  ): Promise<{ session: SessionDetails; learner: LearnerDocument }> {
    let learner: LearnerDocument;

    try {
      learner = await this.learnerModel.create({
        email: input.email,
        passwordHash: await hashPassword(input.password),
        displayName: input.displayName,
        targetLevel: 'N5',
        dailyGoalMinutes: 20,
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw error;
    }

    return { learner, session: await this.createSession(learner._id) };
  }

  async login(input: LoginRequest): Promise<{ session: SessionDetails; learner: LearnerDocument }> {
    const learner = await this.learnerModel.findOne({ email: input.email });
    if (!learner || !(await verifyPassword(input.password, learner.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    return { learner, session: await this.createSession(learner._id) };
  }

  async getSession(token: string): Promise<AuthSessionResponse> {
    const session = await this.sessionModel.findOne({
      tokenHash: hashSessionToken(token),
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }

    const learner = await this.learnerModel.findById(session.learnerId);
    if (!learner) {
      await this.sessionModel.deleteOne({ _id: session._id });
      throw new UnauthorizedException('Your session is no longer valid.');
    }

    return { learner: toLearnerProfile(learner) };
  }

  async updateProfile(
    learnerId: string,
    input: UpdateLearnerProfileRequest,
  ): Promise<LearnerProfile> {
    const learner = await this.learnerModel.findByIdAndUpdate(
      learnerId,
      {
        displayName: input.displayName,
        targetLevel: input.targetLevel,
        dailyGoalMinutes: input.dailyGoalMinutes,
      },
      { new: true, runValidators: true },
    );

    if (!learner) {
      throw new UnauthorizedException('Your account is no longer available.');
    }

    return toLearnerProfile(learner);
  }

  async revokeSession(token: string): Promise<void> {
    await this.sessionModel.deleteOne({ tokenHash: hashSessionToken(token) });
  }

  private async createSession(learnerId: LearnerDocument['_id']): Promise<SessionDetails> {
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + sessionLifetimeMs);
    await this.sessionModel.create({
      learnerId,
      tokenHash: hashSessionToken(token),
      expiresAt,
    });
    return { token, expiresAt };
  }
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function toLearnerProfile(learner: LearnerDocument): LearnerProfile {
  return {
    id: learner._id.toString(),
    email: learner.email,
    displayName: learner.displayName,
    targetLevel: learner.targetLevel,
    dailyGoalMinutes: learner.dailyGoalMinutes,
    createdAt: learner.createdAt.toISOString(),
    updatedAt: learner.updatedAt.toISOString(),
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}
