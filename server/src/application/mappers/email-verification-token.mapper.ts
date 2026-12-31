import { randomUUID } from 'node:crypto';
import {
  EmailVerificationTokenEntity,
  type EmailVerificationTokenProps,
} from '../../domain/entities/email-verification-token/email-verification-token.entity';

export interface EmailVerificationTokenPersistenceRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export class EmailVerificationTokenMapper {
  public static toDomain(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
    id?: string,
  ): EmailVerificationTokenEntity;
  public static toDomain(record: EmailVerificationTokenPersistenceRecord): EmailVerificationTokenEntity;
  public static toDomain(
    input: string | EmailVerificationTokenPersistenceRecord,
    tokenHash?: string,
    expiresAt?: Date,
    id: string = randomUUID(),
  ): EmailVerificationTokenEntity {
    if (typeof input === 'string' && tokenHash !== undefined && expiresAt !== undefined) {
      return EmailVerificationTokenEntity.create({ id, userId: input, tokenHash, expiresAt });
    }

    return EmailVerificationTokenEntity.reconstitute(input as EmailVerificationTokenPersistenceRecord);
  }

  public static toPersistence(entity: EmailVerificationTokenEntity): EmailVerificationTokenProps {
    return entity.toObject();
  }
}
