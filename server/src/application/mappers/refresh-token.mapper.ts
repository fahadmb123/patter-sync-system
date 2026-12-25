import { randomUUID } from 'node:crypto';
import { RefreshTokenEntity, type RefreshTokenProps } from '../../domain/entities/refresh-token/refresh-token.entity';

export interface RefreshTokenPersistenceRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export class RefreshTokenMapper {
  public static toDomain(userId: string, tokenHash: string, expiresAt: Date, id?: string): RefreshTokenEntity;
  public static toDomain(record: RefreshTokenPersistenceRecord): RefreshTokenEntity;
  public static toDomain(
    input: string | RefreshTokenPersistenceRecord,
    tokenHash?: string,
    expiresAt?: Date,
    id: string = randomUUID(),
  ): RefreshTokenEntity {
    if (typeof input === 'string' && tokenHash !== undefined && expiresAt !== undefined) {
      return RefreshTokenEntity.create({ id, userId: input, tokenHash, expiresAt });
    }

    return RefreshTokenEntity.reconstitute(input as RefreshTokenPersistenceRecord);
  }

  public static toPersistence(entity: RefreshTokenEntity): RefreshTokenProps { return entity.toObject(); }
}
