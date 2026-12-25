import { SignUpUseCase } from '../../../application/use-cases/auth/sign-up.use-case';
import { prismaClient } from '../../database/prisma.client';
import { AuthDbRepository } from '../../database/repositories/auth-db.repository';
import { appLogger } from '../../logging/winston.logger';
import { BcryptPasswordHasher } from '../../services/bcrypt-password-hasher.service';

const authDbRepository = new AuthDbRepository(prismaClient, appLogger);
const passwordHasher = new BcryptPasswordHasher();

export const signUpUseCase = new SignUpUseCase(
  authDbRepository,
  passwordHasher,
  appLogger,
);
