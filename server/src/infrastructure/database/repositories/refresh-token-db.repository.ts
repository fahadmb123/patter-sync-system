import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { RefreshTokenMapper } from '../../../application/mappers/refresh-token.mapper';
import type { RefreshTokenEntity } from '../../../domain/entities/refresh-token/refresh-token.entity';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class RefreshTokenDbRepository implements IRefreshTokenRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly _prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async create(token: RefreshTokenEntity): Promise<RefreshTokenEntity> {
    try {
      const created = await this._prisma.refreshToken.create({ data: RefreshTokenMapper.toPersistence(token) });

      return RefreshTokenMapper.toDomain(created);
    } catch (error) {
      this._logger.error('Failed to persist refresh token', { userId: token.userId, error: error instanceof Error ? error.message : String(error) });

      ApplicationError.internal(AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE, AUTH_ERROR_CODES.DATABASE_ERROR);
    }
  }

  public async findByTokenHash(tokenHash: string): Promise<RefreshTokenEntity | null> {
    const record = await this._prisma.refreshToken.findUnique({ where: { tokenHash } });

    return record ? RefreshTokenMapper.toDomain(record) : null;
  }

  public async revokeByTokenHash(tokenHash: string, revokedAt: Date = new Date()): Promise<void> {
    await this._prisma.refreshToken.updateMany({ where: { tokenHash, revokedAt: null }, data: { revokedAt } });
  }

  public async revokeAllForUser(userId: string, revokedAt: Date = new Date()): Promise<void> {
    await this._prisma.refreshToken.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt } });
  }
}
