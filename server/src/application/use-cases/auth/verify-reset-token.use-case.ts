import { inject, injectable } from 'tsyringe';
import type { IPasswordResetTokenRepository } from '../../../domain/repositories/data-repository-interfaces/password-reset-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IVerifyResetTokenRequestDTO } from '../../dtos/auth/request/verify-reset-token.request.dto';
import type { IVerifyResetTokenResponseDTO } from '../../dtos/auth/response/verify-reset-token.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class VerifyResetTokenUseCase
  implements IUseCase<IVerifyResetTokenRequestDTO, IVerifyResetTokenResponseDTO>
{
  constructor(
    @inject(DI_TOKENS.PasswordResetTokenRepository)
    private readonly _passwordResetTokenRepository: IPasswordResetTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IVerifyResetTokenRequestDTO): Promise<IVerifyResetTokenResponseDTO> {
    const rawToken = request.token.trim();

    if (!rawToken) {
      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN, AUTH_ERROR_CODES.INVALID_RESET_TOKEN);
    }

    const tokenHash = this._tokenService.hashToken(rawToken);

    const existing = await this._passwordResetTokenRepository.findValidByTokenHash(tokenHash);

    if (!existing) {
      this._logger.warn(AUTH_LOG_MESSAGES.RESET_PASSWORD_REJECTED);

      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN, AUTH_ERROR_CODES.INVALID_RESET_TOKEN);
    }

    return AuthMapper.toVerifyResetTokenResponseDTO();
  }
}
