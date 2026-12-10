import {
  Catch,
  HttpException,
  HttpStatus,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { ApiError } from '@sensai/contracts';
import type { Request, Response } from 'express';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = isHttpException ? exception.message : 'An unexpected error occurred.';
    const payload: ApiError = {
      error: {
        code: isHttpException ? `HTTP_${status}` : 'INTERNAL_ERROR',
        message,
        requestId:
          typeof request.headers['x-request-id'] === 'string'
            ? request.headers['x-request-id']
            : undefined,
      },
    };

    response.status(status).json(payload);
  }
}
