import type { EmailVerificationTokenEntity } from '../../entities/email-verification-token/email-verification-token.entity';

export interface IEmailVerificationTokenRepository {
  create(entry: EmailVerificationTokenEntity): Promise<EmailVerificationTokenEntity>;
  deleteActiveByUserId(userId: string): Promise<void>;
  findValidByTokenHash(tokenHash: string, now?: Date): Promise<EmailVerificationTokenEntity | null>;
  consumeValidByTokenHash(tokenHash: string, now?: Date): Promise<EmailVerificationTokenEntity | null>;
}
