import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { EmailVerificationTokenMapper } from '../../../application/mappers/email-verification-token.mapper';
import type { EmailVerificationTokenEntity } from '../../../domain/entities/email-verification-token/email-verification-token.entity';
import type { IEmailVerificationTokenRepository } from '../../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class EmailVerificationTokenDbRepository implements IEmailVerificationTokenRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly _prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async create(entry: EmailVerificationTokenEntity): Promise<EmailVerificationTokenEntity> {
    try {
      const created = await this._prisma.emailVerificationToken.create({
        data: EmailVerificationTokenMapper.toPersistence(entry),
      });

      return EmailVerificationTokenMapper.toDomain(created);
    } catch (error) {
      this._logger.error('Failed to persist email verification token', {
        userId: entry.userId,
        error: error instanceof Error ? error.message : String(error),
      });

      ApplicationError.internal(AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE, AUTH_ERROR_CODES.DATABASE_ERROR);
    }
  }

  public async deleteActiveByUserId(userId: string): Promise<void> {
    await this._prisma.emailVerificationToken.deleteMany({
      where: { userId, consumedAt: null },
    });
  }

  public async findValidByTokenHash(
    tokenHash: string,
    now: Date = new Date(),
  ): Promise<EmailVerificationTokenEntity | null> {
    const record = await this._prisma.emailVerificationToken.findFirst({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: now } },
    });

    return record ? EmailVerificationTokenMapper.toDomain(record) : null;
  }

  public async consumeValidByTokenHash(
    tokenHash: string,
    now: Date = new Date(),
  ): Promise<EmailVerificationTokenEntity | null> {
    const updated = await this._prisma.emailVerificationToken.updateMany({
      where: { tokenHash, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });

    if (updated.count !== 1) return null;

    const record = await this._prisma.emailVerificationToken.findUnique({ where: { tokenHash } });

    return record ? EmailVerificationTokenMapper.toDomain(record) : null;
  }
}
