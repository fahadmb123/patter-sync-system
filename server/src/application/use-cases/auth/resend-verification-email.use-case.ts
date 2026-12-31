import { inject, injectable } from 'tsyringe';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IEmailVerificationTokenRepository } from '../../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IResendVerificationRequestDTO } from '../../dtos/auth/request/resend-verification.request.dto';
import type { IResendVerificationResponseDTO } from '../../dtos/auth/response/resend-verification.response.dto';
import { dispatchEmailVerificationLink } from '../../helpers/send-email-verification.helper';
import type { IEmailService } from '../../interfaces/services/email-service.interface';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class ResendVerificationEmailUseCase
  implements IUseCase<IResendVerificationRequestDTO, IResendVerificationResponseDTO>
{
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.EmailVerificationTokenRepository)
    private readonly _emailVerificationTokenRepository: IEmailVerificationTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.EmailService) private readonly _emailService: IEmailService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IResendVerificationRequestDTO): Promise<IResendVerificationResponseDTO> {
    const normalizedEmail = UserEntity.normalizeEmail(request.email);

    this._logger.info(AUTH_LOG_MESSAGES.RESEND_VERIFICATION_REQUESTED, { email: normalizedEmail });

    const user = await this._authRepository.findByEmail(normalizedEmail);

    if (!user || user.isEmailVerified) {
      return AuthMapper.toResendVerificationResponseDTO(normalizedEmail);
    }

    await dispatchEmailVerificationLink({
      user,
      verificationTokenRepository: this._emailVerificationTokenRepository,
      tokenService: this._tokenService,
      emailService: this._emailService,
    });

    this._logger.info(AUTH_LOG_MESSAGES.VERIFICATION_EMAIL_SENT, {
      userId: user.id,
      email: user.email,
    });

    return AuthMapper.toResendVerificationResponseDTO(user.email);
  }
}
