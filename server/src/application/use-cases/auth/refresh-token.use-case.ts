import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IRefreshTokenRequestDTO } from '../../dtos/auth/request/refresh-token.request.dto';
import type { IRefreshTokenResult } from '../../dtos/auth/response/refresh-token.response.dto';
import { ApplicationError } from '../../errors/application.error';
import { issueAuthTokenPair } from '../../helpers/issue-auth-tokens.helper';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class RefreshTokenUseCase implements IUseCase<IRefreshTokenRequestDTO, IRefreshTokenResult> {
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly _refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IRefreshTokenRequestDTO): Promise<IRefreshTokenResult> {
    const rawToken = request.refreshToken?.trim();

    if (!rawToken) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.REFRESH_TOKEN_REQUIRED, AUTH_ERROR_CODES.REFRESH_TOKEN_REQUIRED);
    }

    const payload = this._tokenService.verifyRefreshToken(rawToken);

    const tokenHash = this._tokenService.hashToken(rawToken);

    const storedToken = await this._refreshTokenRepository.findByTokenHash(tokenHash);

    if (!storedToken) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
    }

    if (storedToken.isRevoked()) {
      this._logger.warn(AUTH_LOG_MESSAGES.REFRESH_REUSE_DETECTED, { userId: storedToken.userId, tokenId: storedToken.id });

      await this._refreshTokenRepository.revokeAllForUser(storedToken.userId);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.REFRESH_TOKEN_REUSED, AUTH_ERROR_CODES.REFRESH_TOKEN_REUSED);
    }

    if (storedToken.isExpired()) {
      await this._refreshTokenRepository.revokeByTokenHash(tokenHash);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
    }

    const user = await this._authRepository.findById(payload.sub);

    if (!user) {
      await this._refreshTokenRepository.revokeByTokenHash(tokenHash);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.INVALID_TOKEN);
    }

    await this._refreshTokenRepository.revokeByTokenHash(tokenHash);

    const { accessToken, refreshToken } = await issueAuthTokenPair(user, this._tokenService, this._refreshTokenRepository);

    this._logger.info(AUTH_LOG_MESSAGES.REFRESH_COMPLETED, { userId: user.id });

    return { accessToken, refreshToken, response: AuthMapper.toRefreshTokenResponseDTO(user) };
  }
}
