import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import {
  type AuthSessionResponse,
  loginRequestSchema,
  registerRequestSchema,
} from '@sensai/contracts';
import type { Request, Response } from 'express';
import type { CookieOptions } from 'express';

import { parseBody } from '../common/parse-body.js';
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { AuthService, toLearnerProfile } from './auth.service.js';
import { readCookie, SESSION_COOKIE_NAME } from './session.guard.js';
import { SessionAuthGuard } from './session.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponse> {
    const result = await this.authService.register(parseBody(registerRequestSchema, body));
    setSessionCookie(response, result.session.token, result.session.expiresAt);
    return { learner: toLearnerProfile(result.learner) };
  }

  @Post('login')
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthSessionResponse> {
    const result = await this.authService.login(parseBody(loginRequestSchema, body));
    setSessionCookie(response, result.session.token, result.session.expiresAt);
    return { learner: toLearnerProfile(result.learner) };
  }

  @Post('logout')
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE_NAME);
    if (token) {
      await this.authService.revokeSession(token);
    }
    response.clearCookie(SESSION_COOKIE_NAME, cookieOptions());
  }

  @Get('session')
  @UseGuards(SessionAuthGuard)
  async getSession(@Req() request: Request): Promise<AuthSessionResponse> {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE_NAME);
    if (!token) {
      throw new UnauthorizedException('Please sign in to continue.');
    }
    return this.authService.getSession(token);
  }
}

function setSessionCookie(response: Response, token: string, expiresAt: Date): void {
  response.cookie(SESSION_COOKIE_NAME, token, {
    ...cookieOptions(),
    expires: expiresAt,
  });
}

function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  };
}
