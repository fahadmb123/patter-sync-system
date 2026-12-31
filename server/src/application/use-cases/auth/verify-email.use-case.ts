import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IEmailVerificationTokenRepository } from '../../../domain/repositories/data-repository-interfaces/email-verification-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IVerifyEmailRequestDTO } from '../../dtos/auth/request/verify-email.request.dto';
import type { IVerifyEmailResponseDTO } from '../../dtos/auth/response/verify-email.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class VerifyEmailUseCase implements IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.EmailVerificationTokenRepository)
    private readonly _emailVerificationTokenRepository: IEmailVerificationTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IVerifyEmailRequestDTO): Promise<IVerifyEmailResponseDTO> {
    const rawToken = request.token.trim();

    if (!rawToken) {
      ApplicationError.badRequest(
        AUTH_ERROR_MESSAGES.INVALID_VERIFICATION_TOKEN,
        AUTH_ERROR_CODES.INVALID_VERIFICATION_TOKEN,
      );
    }

    const tokenHash = this._tokenService.hashToken(rawToken);

    const consumed = await this._emailVerificationTokenRepository.consumeValidByTokenHash(tokenHash);

    if (!consumed) {
      this._logger.warn(AUTH_LOG_MESSAGES.VERIFY_EMAIL_REJECTED);

      ApplicationError.badRequest(
        AUTH_ERROR_MESSAGES.INVALID_VERIFICATION_TOKEN,
        AUTH_ERROR_CODES.INVALID_VERIFICATION_TOKEN,
      );
    }

    const user = await this._authRepository.findById(consumed.userId);

    if (!user) {
      ApplicationError.badRequest(
        AUTH_ERROR_MESSAGES.INVALID_VERIFICATION_TOKEN,
        AUTH_ERROR_CODES.INVALID_VERIFICATION_TOKEN,
      );
    }

    const verifiedUser = user.isEmailVerified
      ? user
      : await this._authRepository.markEmailVerified(user.id);

    await this._emailVerificationTokenRepository.deleteActiveByUserId(verifiedUser.id).catch(() => undefined);

    this._logger.info(AUTH_LOG_MESSAGES.VERIFY_EMAIL_COMPLETED, {
      userId: verifiedUser.id,
      email: verifiedUser.email,
    });

    return AuthMapper.toVerifyEmailResponseDTO(verifiedUser.email, true);
  }
}
