import type { PrismaClient } from '@prisma/client';
import 'reflect-metadata';
import { container, instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import type { ILogger } from '../../application/interfaces/services/logger.interface';
import type { IPasswordHasher } from '../../application/interfaces/services/password-hasher.interface';
import type { ITokenService } from '../../application/interfaces/services/token-service.interface';
import type { IEmailService } from '../../application/interfaces/services/email-service.interface';
import { envConfig } from '../../config/env.config';
import { HealthController } from '../../presentation/controllers/health/health.controller';
import { AuthMiddleware } from '../../presentation/middleware/auth/auth.middleware';
import { ErrorMiddleware } from '../../presentation/middleware/error/error.middleware';
import { DI_TOKENS } from '../../shared/constants/di-tokens';
import { createPrismaClient } from '../database/prisma.client';
import { PinoLogger } from '../logging/pino.logger';
import { BcryptPasswordHasher } from '../services/bcrypt-password-hasher.service';
import { BrevoEmailService } from '../services/brevo-email.service';
import { JwtTokenService } from '../services/jwt-token.service';

export function configureParentContainer(target: DependencyContainer = container): DependencyContainer {
  if (!target.isRegistered(DI_TOKENS.LogLevel)) target.registerInstance<string>(DI_TOKENS.LogLevel, envConfig.LOG_LEVEL);

  if (!target.isRegistered(DI_TOKENS.BcryptSaltRounds)) target.registerInstance<number>(DI_TOKENS.BcryptSaltRounds, envConfig.BCRYPT_SALT_ROUNDS);

  if (!target.isRegistered(DI_TOKENS.JwtSecret)) target.registerInstance<string>(DI_TOKENS.JwtSecret, envConfig.JWT_SECRET);

  if (!target.isRegistered(DI_TOKENS.JwtRefreshSecret)) target.registerInstance<string>(DI_TOKENS.JwtRefreshSecret, envConfig.JWT_REFRESH_SECRET);

  if (!target.isRegistered(DI_TOKENS.JwtAccessExpiresIn)) target.registerInstance<string>(DI_TOKENS.JwtAccessExpiresIn, envConfig.JWT_ACCESS_EXPIRES_IN);

  if (!target.isRegistered(DI_TOKENS.JwtRefreshExpiresIn)) target.registerInstance<string>(DI_TOKENS.JwtRefreshExpiresIn, envConfig.JWT_REFRESH_EXPIRES_IN);

  if (!target.isRegistered(DI_TOKENS.Logger)) target.registerSingleton<ILogger>(DI_TOKENS.Logger, PinoLogger);

  if (!target.isRegistered(DI_TOKENS.PrismaClient)) {
    target.register<PrismaClient>(DI_TOKENS.PrismaClient, {
      useFactory: instanceCachingFactory<PrismaClient>((c) => createPrismaClient(c.resolve<ILogger>(DI_TOKENS.Logger))),
    });
  }

  if (!target.isRegistered(DI_TOKENS.PasswordHasher)) target.registerSingleton<IPasswordHasher>(DI_TOKENS.PasswordHasher, BcryptPasswordHasher);

  if (!target.isRegistered(DI_TOKENS.TokenService)) target.registerSingleton<ITokenService>(DI_TOKENS.TokenService, JwtTokenService);

  if (!target.isRegistered(DI_TOKENS.EmailService)) target.registerSingleton<IEmailService>(DI_TOKENS.EmailService, BrevoEmailService);

  if (!target.isRegistered(DI_TOKENS.ErrorMiddleware)) target.registerSingleton<ErrorMiddleware>(DI_TOKENS.ErrorMiddleware, ErrorMiddleware);

  if (!target.isRegistered(DI_TOKENS.AuthMiddleware)) target.registerSingleton<AuthMiddleware>(DI_TOKENS.AuthMiddleware, AuthMiddleware);

  if (!target.isRegistered(DI_TOKENS.HealthController)) target.registerSingleton<HealthController>(DI_TOKENS.HealthController, HealthController);

  return target;
}

export const parentContainer: DependencyContainer = configureParentContainer();
