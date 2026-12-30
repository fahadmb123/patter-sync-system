import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { PasswordResetTokenMapper } from '../../../application/mappers/password-reset-token.mapper';
import type { PasswordResetTokenEntity } from '../../../domain/entities/password-reset-token/password-reset-token.entity';
import type { IPasswordResetTokenRepository } from '../../../domain/repositories/data-repository-interfaces/password-reset-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class PasswordResetTokenDbRepository implements IPasswordResetTokenRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly _prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async create(entry: PasswordResetTokenEntity): Promise<PasswordResetTokenEntity> {
    try {
      const created = await this._prisma.passwordResetToken.create({
        data: PasswordResetTokenMapper.toPersistence(entry),
      });

      return PasswordResetTokenMapper.toDomain(created);
    } catch (error) {
      this._logger.error('Failed to persist password reset token', {
        userId: entry.userId,
        error: error instanceof Error ? error.message : String(error),
      });

      ApplicationError.internal(AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE, AUTH_ERROR_CODES.DATABASE_ERROR);
    }
  }

  public async deleteActiveByUserId(userId: string): Promise<void> {
    await this._prisma.passwordResetToken.deleteMany({
      where: { userId, consumedAt: null },
    });
  }

  public async findValidByTokenHash(
    tokenHash: string,
    now: Date = new Date(),
  ): Promise<PasswordResetTokenEntity | null> {
    const record = await this._prisma.passwordResetToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: now } },
    });

    return record ? PasswordResetTokenMapper.toDomain(record) : null;
  }

  public async consumeValidByTokenHash(
    tokenHash: string,
    now: Date = new Date(),
  ): Promise<PasswordResetTokenEntity | null> {
    const updated = await this._prisma.passwordResetToken.updateMany({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });

    if (updated.count !== 1) return null;

    const record = await this._prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    return record ? PasswordResetTokenMapper.toDomain(record) : null;
  }
}
