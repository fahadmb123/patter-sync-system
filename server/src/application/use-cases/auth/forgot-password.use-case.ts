import { randomBytes } from 'node:crypto';
import { inject, injectable } from 'tsyringe';
import { envConfig } from '../../../config/env.config';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IPasswordResetTokenRepository } from '../../../domain/repositories/data-repository-interfaces/password-reset-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IForgotPasswordRequestDTO } from '../../dtos/auth/request/forgot-password.request.dto';
import type { IForgotPasswordResponseDTO } from '../../dtos/auth/response/forgot-password.response.dto';
import type { IEmailService } from '../../interfaces/services/email-service.interface';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';
import { PasswordResetTokenMapper } from '../../mappers/password-reset-token.mapper';

@injectable()
export class ForgotPasswordUseCase implements IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.PasswordResetTokenRepository)
    private readonly _passwordResetTokenRepository: IPasswordResetTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.EmailService) private readonly _emailService: IEmailService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IForgotPasswordRequestDTO): Promise<IForgotPasswordResponseDTO> {
    const normalizedEmail = UserEntity.normalizeEmail(request.email);

    this._logger.info(AUTH_LOG_MESSAGES.FORGOT_PASSWORD_REQUESTED, { email: normalizedEmail });

    const user = await this._authRepository.findByEmail(normalizedEmail);

    if (!user) return AuthMapper.toForgotPasswordResponseDTO(normalizedEmail);

    const expiresInMinutes = envConfig.PASSWORD_RESET_EXPIRES_MINUTES;

    const rawToken = randomBytes(32).toString('hex');

    const tokenHash = this._tokenService.hashToken(rawToken);

    const expiresAt = new Date(Date.now() + expiresInMinutes * 60_000);

    await this._passwordResetTokenRepository.deleteActiveByUserId(user.id);

    await this._passwordResetTokenRepository.create(
      PasswordResetTokenMapper.toDomain(user.id, tokenHash, expiresAt),
    );

    const webBaseUrl = envConfig.WEB_APP_URL.replace(/\/+$/, '');

    const resetUrl = `${webBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    try {
      await this._emailService.sendPasswordResetEmail({
        toEmail: user.email,
        toName: user.fullName,
        resetUrl,
        expiresInMinutes,
      });
    } catch (error) {
      await this._passwordResetTokenRepository.deleteActiveByUserId(user.id).catch(() => undefined);

      throw error;
    }

    this._logger.info(AUTH_LOG_MESSAGES.FORGOT_PASSWORD_EMAIL_SENT, { userId: user.id, email: user.email });

    return AuthMapper.toForgotPasswordResponseDTO(user.email);
  }
}
