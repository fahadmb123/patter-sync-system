import { randomUUID } from 'node:crypto';
import {
  PasswordResetTokenEntity,
  type PasswordResetTokenProps,
} from '../../domain/entities/password-reset-token/password-reset-token.entity';

export interface PasswordResetTokenPersistenceRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export class PasswordResetTokenMapper {
  public static toDomain(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    id?: string,
  ): PasswordResetTokenEntity;
  public static toDomain(record: PasswordResetTokenPersistenceRecord): PasswordResetTokenEntity;
  public static toDomain(
    input: string | PasswordResetTokenPersistenceRecord,
    tokenHash?: string,
    expiresAt?: Date,
    id: string = randomUUID(),
  ): PasswordResetTokenEntity {
    if (typeof input === 'string' && tokenHash !== undefined && expiresAt !== undefined) {
      return PasswordResetTokenEntity.create({ id, userId: input, tokenHash, expiresAt });
    }

    return PasswordResetTokenEntity.reconstitute(input as PasswordResetTokenPersistenceRecord);
  }

  public static toPersistence(entity: PasswordResetTokenEntity): PasswordResetTokenProps { return entity.toObject(); }
}
