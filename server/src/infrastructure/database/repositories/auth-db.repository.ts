import type { PrismaClient } from '@prisma/client';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_FIELDS,
} from '../../../shared/constants/messages/error/auth.error-messages';
import { UserPrismaMapper } from '../mappers/user.prisma-mapper';

function isPrismaUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

export class AuthDbRepository implements IAuthRepository {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly logger: ILogger,
  ) {}

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const normalizedEmail = UserEntity.normalizeEmail(email);
    const record = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    return record ? UserPrismaMapper.toDomain(record) : null;
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const record = await this.prisma.user.findUnique({
      where: { id },
    });
    return record ? UserPrismaMapper.toDomain(record) : null;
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
      const persistenceData = UserPrismaMapper.toPersistence(user);
      const created = await this.prisma.user.create({
        data: persistenceData,
      });

      this.logger.info('Persisted new user record in auth DB', {
        userId: created.id,
        email: created.email,
      });

      return UserPrismaMapper.toDomain(created);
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
    return UserPrismaMapper.toDomain(updated);
  }

  public async updatePasswordHash(id: string, passwordHash: string): Promise<UserEntity> {
    const updated = await this.prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
    return UserPrismaMapper.toDomain(updated);
  }
}
