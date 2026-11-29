import { randomUUID } from 'node:crypto';
import { jest } from '@jest/globals';
import type { INestApplication } from '@nestjs/common';
import type { App } from 'supertest/types';

jest.unstable_mockModule('@nestjs/throttler', () => {
  class TestThrottlerGuard {
    canActivate(): boolean {
      return true;
    }
  }

  class TestThrottlerModule {}

  return {
    Throttle: () => () => undefined,
    ThrottlerGuard: TestThrottlerGuard,
    ThrottlerModule: {
      forRoot: () => ({ module: TestThrottlerModule }),
    },
  };
});

const { afterEach, beforeEach, describe, expect, it } =
  await import('@jest/globals');
const { ValidationPipe } = await import('@nestjs/common');
const { JwtService } = await import('@nestjs/jwt');
const { Test } = await import('@nestjs/testing');
const { default: request } = await import('supertest');
const { DataSource } = await import('typeorm');
const { AppModule } = await import('../src/app.module');
const { Course } = await import('../src/courses/entities/course.entity');
const { User } = await import('../src/users/entities/user.entity');
const { UserRole } = await import('../src/users/user-role.enum');
const { ApiExceptionFilter } =
  await import('../src/common/api-exception.filter');
const { configureOpenApi } = await import('../src/openapi/openapi');

describe('CourseHub API (e2e)', () => {
  let app: INestApplication<App>;
  let testUserEmail: string | undefined;
  let testCourseTitle: string | undefined;

  beforeEach(async () => {
    testUserEmail = undefined;
    testCourseTitle = undefined;
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new ApiExceptionFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    configureOpenApi(app, 'test');
    await app.init();
  });

  it('GET /v1/courses is public and returns a paginated list', () => {
    return request(app.getHttpServer())
      .get('/v1/courses')
      .expect(200)
      .expect(({ body }) => {
        expect(body).toEqual(
          expect.objectContaining({
            items: expect.any(Array),
            meta: expect.objectContaining({
              total: expect.any(Number),
              page: 1,
              limit: 10,
            }),
          }),
        );
      });
  });

  it('POST /courses rejects requests without an access token', () => {
    return request(app.getHttpServer())
      .post('/v1/courses')
      .send({ title: 'E2E course', level: 'beginner' })
      .expect(401)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 401,
          error: 'UnauthorizedException',
          message: expect.any(String),
        });
      });
  });

  it('POST /courses rejects an authenticated student with 403', async () => {
    const users = app.get(DataSource).getRepository(User);
    const email = `e2e-${randomUUID()}@example.test`;
    testUserEmail = email;

    const student = await users.save(
      users.create({
        email,
        passwordHash: 'not-used-by-this-test',
        role: UserRole.STUDENT,
      }),
    );
    const token = await app.get(JwtService).signAsync({
      sub: student.id,
      email: student.email,
      role: student.role,
    });

    await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'E2E forbidden course', level: 'beginner' })
      .expect(403)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          statusCode: 403,
          error: 'Forbidden',
          message: expect.any(String),
        });
      });
  });

  it('publishes the v1 routes and Bearer security in the OpenAPI contract', async () => {
    await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200)
      .expect(({ body }) => {
        expect(body.info.version).toBe('1.0.0');
        expect(body.paths).toHaveProperty('/v1/auth/register');
        expect(body.paths).toHaveProperty('/v1/auth/login');
        expect(body.paths).toHaveProperty('/v1/auth/me');
        expect(body.paths).toHaveProperty('/v1/courses');
        expect(body.paths).toHaveProperty('/v1/students');
        expect(body.paths).toHaveProperty('/v1/enrollments');
        expect(
          body.paths['/v1/auth/login'].post.requestBody.content[
            'application/json'
          ].schema,
        ).toEqual({ $ref: '#/components/schemas/LoginDto' });
        expect(
          body.components.schemas.LoginDto.properties.password,
        ).toMatchObject({
          writeOnly: true,
          minLength: 8,
          maxLength: 72,
        });
        expect(body.paths['/v1/courses'].get.parameters).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ name: 'level', in: 'query' }),
            expect.objectContaining({ name: 'page', in: 'query' }),
          ]),
        );
        expect(body.paths['/v1/courses'].post.security).toContainEqual({
          bearerAuth: [],
        });
        expect(body.paths['/v1/courses'].post.responses).toHaveProperty('401');
        expect(body.paths['/v1/courses'].post.responses).toHaveProperty('403');
        expect(body.components.securitySchemes.bearerAuth).toMatchObject({
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        });
      });
  });

  it('POST /courses creates a course for an authenticated teacher', async () => {
    const dataSource = app.get(DataSource);
    const users = dataSource.getRepository(User);
    const email = `e2e-${randomUUID()}@example.test`;
    const title = `E2E course ${randomUUID()}`;
    testUserEmail = email;
    testCourseTitle = title;

    const teacher = await users.save(
      users.create({
        email,
        passwordHash: 'not-used-by-this-test',
        role: UserRole.TEACHER,
      }),
    );
    const token = await app.get(JwtService).signAsync({
      sub: teacher.id,
      email: teacher.email,
      role: teacher.role,
    });

    await request(app.getHttpServer())
      .post('/v1/courses')
      .set('Authorization', `Bearer ${token}`)
      .send({ title, level: 'beginner', isPublished: true })
      .expect(201)
      .expect(({ body }) => {
        expect(body).toMatchObject({
          title,
          level: 'beginner',
          isPublished: true,
          createdBy: { id: teacher.id },
        });
        expect(body.id).toEqual(expect.any(Number));
      });
  });

  afterEach(async () => {
    try {
      if (testCourseTitle || testUserEmail) {
        const dataSource = app.get(DataSource);
        if (testCourseTitle) {
          await dataSource
            .getRepository(Course)
            .delete({ title: testCourseTitle });
        }
        if (testUserEmail) {
          await dataSource.getRepository(User).delete({ email: testUserEmail });
        }
      }
    } finally {
      await app.close();
    }
  });
});
