import { jest } from '@jest/globals';
import { ArgumentsHost, Logger, NotFoundException } from '@nestjs/common';
import { GraphQLError } from 'graphql';
import { ApiExceptionFilter } from './api-exception.filter';

describe('ApiExceptionFilter', () => {
  const response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };
  const host = {
    getType: () => 'http',
    switchToHttp: () => ({ getResponse: () => response }),
  } as ArgumentsHost;
  const graphqlHost = {
    getType: () => 'graphql',
  } as unknown as ArgumentsHost;
  const filter = new ApiExceptionFilter();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a consistent shape for HTTP errors', () => {
    filter.catch(new NotFoundException('Course not found'), host);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.json).toHaveBeenCalledWith({
      statusCode: 404,
      message: 'Course not found',
      error: 'Not Found',
    });
  });

  it('does not expose internal exception messages or stack traces', () => {
    const logger = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    const internalError = new Error('password=secret; database stack');

    filter.catch(internalError, host);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.json).toHaveBeenCalledWith({
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
    });
    expect(JSON.stringify(response.json.mock.calls)).not.toContain('secret');
    logger.mockRestore();
  });

  it('formats HTTP exceptions as GraphQL errors without using an HTTP response', () => {
    let graphqlError: unknown;

    try {
      filter.catch(new NotFoundException('Course not found'), graphqlHost);
    } catch (error) {
      graphqlError = error;
    }

    expect(graphqlError).toBeInstanceOf(GraphQLError);
    expect(graphqlError).toMatchObject({
      message: 'Course not found',
      extensions: { code: 'Not Found', statusCode: 404 },
    });
    expect(response.status).not.toHaveBeenCalled();
  });

  it('hides unexpected GraphQL exception details', () => {
    const logger = jest
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined);
    let graphqlError: unknown;

    try {
      filter.catch(new Error('database connection secret'), graphqlHost);
    } catch (error) {
      graphqlError = error;
    }

    expect(graphqlError).toBeInstanceOf(GraphQLError);
    expect(graphqlError).toMatchObject({
      message: 'Internal server error',
      extensions: { statusCode: 500 },
    });
    expect(String(graphqlError)).not.toContain('secret');
    logger.mockRestore();
  });
});
