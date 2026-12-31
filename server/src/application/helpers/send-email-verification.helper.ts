import { randomBytes } from 'node:crypto';
import { envConfig } from '../../config/env.config';
import type { UserEntity } from '../../domain/entities/user/user.entity';
import type { IEmailVerificationTokenRepository } from '../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import type { IEmailService } from '../interfaces/services/email-service.interface';
import type { ITokenService } from '../interfaces/services/token-service.interface';
import { EmailVerificationTokenMapper } from '../mappers/email-verification-token.mapper';

interface DispatchVerificationOptions {
  user: UserEntity;
  verificationTokenRepository: IEmailVerificationTokenRepository;
  tokenService: ITokenService;
  emailService: IEmailService;
}

export async function dispatchEmailVerificationLink({
  user,
  verificationTokenRepository,
  tokenService,
  emailService,
}: DispatchVerificationOptions): Promise<void> {
  const expiresInMinutes = envConfig.EMAIL_VERIFICATION_EXPIRES_MINUTES;
  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = tokenService.hashToken(rawToken);
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60_000);

  await verificationTokenRepository.deleteActiveByUserId(user.id);
  await verificationTokenRepository.create(
    EmailVerificationTokenMapper.toDomain(user.id, tokenHash, expiresAt),
  );

  const webBaseUrl = envConfig.WEB_APP_URL.replace(/\/+$/, '');
  const verifyUrl = `${webBaseUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;

  try {
    await emailService.sendEmailVerificationEmail({
      toEmail: user.email,
      toName: user.fullName,
      verifyUrl,
      expiresInMinutes,
    });
  } catch (error) {
    await verificationTokenRepository.deleteActiveByUserId(user.id).catch(() => undefined);
    throw error;
  }
}
