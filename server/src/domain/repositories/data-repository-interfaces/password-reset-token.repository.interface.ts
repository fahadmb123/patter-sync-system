import type { PasswordResetTokenEntity } from '../../entities/password-reset-token/password-reset-token.entity';

export interface IPasswordResetTokenRepository {
  create(entry: PasswordResetTokenEntity): Promise<PasswordResetTokenEntity>;

  deleteActiveByUserId(userId: string): Promise<void>;

  findValidByTokenHash(tokenHash: string, now?: Date): Promise<PasswordResetTokenEntity | null>;

  consumeValidByTokenHash(tokenHash: string, now?: Date): Promise<PasswordResetTokenEntity | null>;
}
