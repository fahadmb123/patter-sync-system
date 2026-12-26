import { randomUUID } from 'node:crypto';
import {
  DesktopAuthCodeEntity,
  type DesktopAuthCodeProps,
} from '../../domain/entities/desktop-auth-code/desktop-auth-code.entity';

export interface DesktopAuthCodePersistenceRecord {
  id: string;
  userId: string;
  codeHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export class DesktopAuthCodeMapper {
  public static toDomain(userId: string, codeHash: string, expiresAt: Date, id?: string): DesktopAuthCodeEntity;
  public static toDomain(record: DesktopAuthCodePersistenceRecord): DesktopAuthCodeEntity;
  public static toDomain(
    input: string | DesktopAuthCodePersistenceRecord,
    codeHash?: string,
    expiresAt?: Date,
    id: string = randomUUID(),
  ): DesktopAuthCodeEntity {
    if (typeof input === 'string' && codeHash !== undefined && expiresAt !== undefined) {
      return DesktopAuthCodeEntity.create({ id, userId: input, codeHash, expiresAt });
    }

    return DesktopAuthCodeEntity.reconstitute(input as DesktopAuthCodePersistenceRecord);
  }

  public static toPersistence(entity: DesktopAuthCodeEntity): DesktopAuthCodeProps { return entity.toObject(); }
}
