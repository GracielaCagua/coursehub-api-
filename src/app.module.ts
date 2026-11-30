import { Logger, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { GraphQLModule } from '@nestjs/graphql';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Request, Response } from 'express';
import * as Joi from 'joi';

import { CoursesModule } from './courses/courses.module';
import { StudentsModule } from './students/students.module';
import { EnrollmentsModule } from './enrollments/enrollments.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { RequestLoggingMiddleware } from './common/request-logging.middleware';
import { GraphqlThrottlerGuard } from './common/graphql-throttler.guard';

@Module({
  imports: [
    // Sesión 13: configuración global validada al iniciar
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'test' ? '.env.test.local' : '.env',
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'test', 'production')
          .default('development'),
        PORT: Joi.number().port().default(3000),
        LOG_LEVEL: Joi.string()
          .valid('debug', 'log', 'warn', 'error')
          .default('log'),
        CORS_ORIGINS: Joi.string().min(1).default('http://localhost:5173'),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().port().default(5432),
        DB_NAME: Joi.string().required(),
        DB_USER: Joi.string().required(),
        DB_PASSWORD: Joi.string().allow('').required(),
        JWT_SECRET: Joi.string().min(32).required(),
        JWT_EXPIRES_IN: Joi.string()
          .pattern(/^\d+(ms|s|m|h|d|w|y)$/)
          .default('15m'),
      }),
    }),

    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      path: '/graphql',
      introspection: process.env.NODE_ENV !== 'production',
      context: ({ req, res }: { req: Request; res: Response }) => ({
        req,
        res,
      }),
    }),

    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }]),

    // Sesión 14: TypeORM configurado según el ambiente
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const nodeEnv = config.getOrThrow<string>('NODE_ENV');
        const databaseName = config.getOrThrow<string>('DB_NAME');
        if (nodeEnv === 'test' && databaseName !== 'coursehub_test') {
          throw new Error(
            'E2E tests may only use the dedicated coursehub_test database',
          );
        }
        const synchronize =
          nodeEnv === 'development' || nodeEnv === 'test';

        // Registro NO sensible: nunca se imprime la contraseña ni el objeto completo
        new Logger('Database').log(
          `Ambiente: ${nodeEnv} | synchronize: ${synchronize}`,
        );

        return {
          type: 'postgres' as const,
          host: config.getOrThrow<string>('DB_HOST'),
          port: config.getOrThrow<number>('DB_PORT'),
          username: config.getOrThrow<string>('DB_USER'),
          password: config.getOrThrow<string>('DB_PASSWORD'),
          database: databaseName,
          autoLoadEntities: true,
          synchronize,
        };
      },
    }),

    CoursesModule,
    StudentsModule,
    EnrollmentsModule,
    // Sesión 15: usuarios y registro con hash
    UsersModule,
    AuthModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: GraphqlThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestLoggingMiddleware).forRoutes('*');
  }
}
