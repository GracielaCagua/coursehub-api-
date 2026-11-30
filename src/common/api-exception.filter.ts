import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { Response } from 'express';

type ErrorResponse = {
  statusCode: number;
  message: string | string[];
  error: string;
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType<string>() === 'graphql') {
      if (exception instanceof HttpException) {
        const errorResponse = toErrorResponse(exception);
        const message = Array.isArray(errorResponse.message)
          ? errorResponse.message.join(', ')
          : errorResponse.message;
        throw new GraphQLError(message, {
          extensions: {
            code: errorResponse.error,
            statusCode: errorResponse.statusCode,
          },
        });
      }

      this.logger.error('Unhandled API exception');
      throw new GraphQLError('Internal server error', {
        extensions: {
          code: 'Internal Server Error',
          statusCode: 500,
        },
      });
    }

    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof HttpException) {
      response.status(exception.getStatus()).json(toErrorResponse(exception));
      return;
    }

    this.logger.error('Unhandled API exception');
    const errorResponse: ErrorResponse = {
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
    };
    response.status(errorResponse.statusCode).json(errorResponse);
  }
}

function toErrorResponse(exception: HttpException): ErrorResponse {
  const statusCode = exception.getStatus();
  const body = exception.getResponse();
  const details =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>)
      : undefined;
  const rawMessage = details?.message;
  const message =
    typeof rawMessage === 'string' ||
    (Array.isArray(rawMessage) &&
      rawMessage.every((item) => typeof item === 'string'))
      ? rawMessage
      : typeof body === 'string'
        ? body
        : exception.message;
  const error =
    typeof details?.error === 'string' ? details.error : exception.name;

  return { statusCode, message, error };
}
