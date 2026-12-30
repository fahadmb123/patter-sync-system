import type { PrismaClient } from '@prisma/client';
import { inject, injectable } from 'tsyringe';
import { ApplicationError } from '../../../application/errors/application.error';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import { DesktopAuthCodeMapper } from '../../../application/mappers/desktop-auth-code.mapper';
import type { DesktopAuthCodeEntity } from '../../../domain/entities/desktop-auth-code/desktop-auth-code.entity';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';

@injectable()
export class DesktopAuthCodeDbRepository implements IDesktopAuthCodeRepository {
  constructor(
    @inject(DI_TOKENS.PrismaClient) private readonly _prisma: PrismaClient,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async create(entry: DesktopAuthCodeEntity): Promise<DesktopAuthCodeEntity> {
    try {
      if (entry.stateHash) {
        await this._prisma.desktopAuthCode.deleteMany({ where: { stateHash: entry.stateHash } });
      }

      const created = await this._prisma.desktopAuthCode.create({ data: DesktopAuthCodeMapper.toPersistence(entry) });

      return DesktopAuthCodeMapper.toDomain(created);
    } catch (error) {
      this._logger.error('Failed to persist desktop handoff code', { userId: entry.userId, error: error instanceof Error ? error.message : String(error) });

      ApplicationError.internal(AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE, AUTH_ERROR_CODES.DATABASE_ERROR);
    }
  }

  public async findByStateHash(stateHash: string): Promise<DesktopAuthCodeEntity | null> {
    const record = await this._prisma.desktopAuthCode.findUnique({ where: { stateHash } });

    return record ? DesktopAuthCodeMapper.toDomain(record) : null;
  }

  public async consumeValidByCodeHash(codeHash: string, now: Date = new Date()): Promise<DesktopAuthCodeEntity | null> {
    const updated = await this._prisma.desktopAuthCode.updateMany({
      where: { codeHash, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });

    if (updated.count !== 1) return null;

    const record = await this._prisma.desktopAuthCode.findUnique({ where: { codeHash } });

    return record ? DesktopAuthCodeMapper.toDomain(record) : null;
  }

  public async consumeValidByStateHash(stateHash: string, now: Date = new Date()): Promise<DesktopAuthCodeEntity | null> {
    const updated = await this._prisma.desktopAuthCode.updateMany({
      where: { stateHash, consumedAt: null, expiresAt: { gt: now } },
      data: { consumedAt: now },
    });

    if (updated.count !== 1) return null;

    const record = await this._prisma.desktopAuthCode.findUnique({ where: { stateHash } });

    return record ? DesktopAuthCodeMapper.toDomain(record) : null;
  }
}
