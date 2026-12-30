import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IPasswordResetTokenRepository } from '../../../domain/repositories/data-repository-interfaces/password-reset-token.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IResetPasswordRequestDTO } from '../../dtos/auth/request/reset-password.request.dto';
import type { IResetPasswordResponseDTO } from '../../dtos/auth/response/reset-password.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { IPasswordHasher } from '../../interfaces/services/password-hasher.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class ResetPasswordUseCase implements IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly _refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.PasswordResetTokenRepository)
    private readonly _passwordResetTokenRepository: IPasswordResetTokenRepository,
    @inject(DI_TOKENS.PasswordHasher) private readonly _passwordHasher: IPasswordHasher,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IResetPasswordRequestDTO): Promise<IResetPasswordResponseDTO> {
    if (request.password !== request.confirmPassword) {
      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.PASSWORD_MISMATCH, AUTH_ERROR_CODES.PASSWORD_MISMATCH);
    }

    const rawToken = request.token.trim();

    if (!rawToken) {
      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN, AUTH_ERROR_CODES.INVALID_RESET_TOKEN);
    }

    const tokenHash = this._tokenService.hashToken(rawToken);

    const consumed = await this._passwordResetTokenRepository.consumeValidByTokenHash(tokenHash);

    if (!consumed) {
      this._logger.warn(AUTH_LOG_MESSAGES.RESET_PASSWORD_REJECTED);

      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN, AUTH_ERROR_CODES.INVALID_RESET_TOKEN);
    }

    const user = await this._authRepository.findById(consumed.userId);

    if (!user) {
      ApplicationError.badRequest(AUTH_ERROR_MESSAGES.INVALID_RESET_TOKEN, AUTH_ERROR_CODES.INVALID_RESET_TOKEN);
    }

    const passwordHash = await this._passwordHasher.hash(request.password);

    await this._authRepository.updatePasswordHash(user.id, passwordHash);

    await this._refreshTokenRepository.revokeAllForUser(user.id);

    this._logger.info(AUTH_LOG_MESSAGES.RESET_PASSWORD_COMPLETED, { userId: user.id, email: user.email });

    return AuthMapper.toResetPasswordResponseDTO();
  }
}
