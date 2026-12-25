import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { AuthMapper } from '../../../application/mappers/auth.mapper';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_FIELDS,
} from '../../../shared/constants/messages/error/auth.error-messages';

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

@injectable()
export class AuthDbRepository implements IAuthRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly logger: ILogger,
  ) {}

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const normalizedEmail = UserEntity.normalizeEmail(email);
    const record = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    return record ? AuthMapper.toDomain(record) : null;
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const record = await this.prisma.user.findUnique({
      where: { id },
    });
    return record ? AuthMapper.toDomain(record) : null;
  }

  public async existsByEmail(email: string): Promise<boolean> {
    const normalizedEmail = UserEntity.normalizeEmail(email);
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true },
    });
    return existing !== null;
  }

  public async create(user: UserEntity): Promise<UserEntity> {
    try {
      const persistenceData = AuthMapper.toPersistence(user);
      const created = await this.prisma.user.create({
        data: persistenceData,
      });

      this.logger.info('Persisted new user record in auth DB', {
        userId: created.id,
        email: created.email,
      });

      return AuthMapper.toDomain(created);
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        this.logger.warn('Unique email constraint hit during user insert', {
          email: user.email,
        });
        ApplicationError.conflict(
          AUTH_ERROR_MESSAGES.EMAIL_ALREADY_EXISTS,
          AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS,
          { field: AUTH_FIELDS.EMAIL },
        );
      }

      this.logger.error('Failed to persist user record in auth DB', {
        email: user.email,
        error: error instanceof Error ? error.message : String(error),
      });

      ApplicationError.internal(
        AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE,
        AUTH_ERROR_CODES.DATABASE_ERROR,
      );
    }
  }

  public async markEmailVerified(id: string): Promise<UserEntity> {
    const updated = await this.prisma.user.update({
      where: { id },
      data: { isEmailVerified: true },
    });
    return AuthMapper.toDomain(updated);
  }

  public async updatePasswordHash(id: string, passwordHash: string): Promise<UserEntity> {
    const updated = await this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
    return AuthMapper.toDomain(updated);
  }
}
