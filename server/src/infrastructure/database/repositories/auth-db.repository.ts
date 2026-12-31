import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { AuthMapper } from '../../../application/mappers/auth.mapper';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_FIELDS } from '../../../shared/constants/messages/error/auth.error-messages';

const isPrismaUniqueViolation = (error: unknown): boolean =>
  typeof error === 'object' && error !== null && 'code' in error && (error as { code?: unknown }).code === 'P2002';

@injectable()
export class AuthDbRepository implements IAuthRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly _prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async findByEmail(email: string): Promise<UserEntity | null> {
    const record = await this._prisma.user.findUnique({ where: { email: UserEntity.normalizeEmail(email) } });

    return record ? AuthMapper.toDomain(record) : null;
  }

  public async findById(id: string): Promise<UserEntity | null> {
    const record = await this._prisma.user.findUnique({ where: { id } });

    return record ? AuthMapper.toDomain(record) : null;
  }

  public async existsByEmail(email: string): Promise<boolean> {
    const existing = await this._prisma.user.findUnique({ where: { email: UserEntity.normalizeEmail(email) }, select: { id: true } });

    return existing !== null;
  }

  public async create(user: UserEntity): Promise<UserEntity> {
    try {
      const created = await this._prisma.user.create({ data: AuthMapper.toPersistence(user) });

      this._logger.info('Persisted new user record in auth DB', { userId: created.id, email: created.email });

      return AuthMapper.toDomain(created);
    } catch (error) {
      if (isPrismaUniqueViolation(error)) {
        this._logger.warn('Unique email constraint hit during user insert', { email: user.email });

        ApplicationError.conflict(AUTH_ERROR_MESSAGES.EMAIL_ALREADY_EXISTS, AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS, { field: AUTH_FIELDS.EMAIL });
      }

      this._logger.error('Failed to persist user record in auth DB', { email: user.email, error: error instanceof Error ? error.message : String(error) });

      ApplicationError.internal(AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE, AUTH_ERROR_CODES.DATABASE_ERROR);
    }
  }

  public async markEmailVerified(id: string): Promise<UserEntity> {
    return AuthMapper.toDomain(await this._prisma.user.update({ where: { id }, data: { isEmailVerified: true } }));
  }

  public async deleteById(id: string): Promise<void> {
    await this._prisma.user.deleteMany({ where: { id } });
  }

  public async updatePasswordHash(id: string, passwordHash: string): Promise<UserEntity> {
    return AuthMapper.toDomain(await this._prisma.user.update({ where: { id }, data: { passwordHash } }));
  }
}
