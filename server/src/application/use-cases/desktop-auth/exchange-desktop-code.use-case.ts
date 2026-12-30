import { inject, injectable } from 'tsyringe';
import type { DesktopAuthCodeEntity } from '../../../domain/entities/desktop-auth-code/desktop-auth-code.entity';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IExchangeDesktopCodeRequestDTO } from '../../dtos/desktop-auth/request/exchange-desktop-code.request.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../../dtos/desktop-auth/response/exchange-desktop-code.response.dto';
import { ApplicationError } from '../../errors/application.error';
import { issueAuthTokenPair } from '../../helpers/issue-auth-tokens.helper';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class ExchangeDesktopAuthCodeUseCase
  implements IUseCase<IExchangeDesktopCodeRequestDTO, IExchangeDesktopCodeResponseDTO>
{
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly _refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.DesktopAuthCodeRepository)
    private readonly _desktopAuthCodeRepository: IDesktopAuthCodeRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: IExchangeDesktopCodeRequestDTO): Promise<IExchangeDesktopCodeResponseDTO> {
    const rawCode = request.code?.trim();

    if (rawCode) {
      const consumed = await this.consumeByCode(rawCode, request.codeVerifier?.trim());

      return this.completeExchange(consumed);
    }

    const rawState = request.state?.trim();

    const codeVerifier = request.codeVerifier?.trim();

    if (!rawState || !codeVerifier) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const stateHash = this._tokenService.hashToken(rawState);

    const existing = await this._desktopAuthCodeRepository.findByStateHash(stateHash);

    if (!existing) return AuthMapper.toDesktopAuthPendingResponseDTO();

    if (
      existing.isConsumed() ||
      existing.isExpired() ||
      !existing.codeChallenge ||
      !this._tokenService.verifyPkceChallenge(codeVerifier, existing.codeChallenge)
    ) {
      this._logger.warn(AUTH_LOG_MESSAGES.DESKTOP_CODE_REJECTED);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const consumed = await this._desktopAuthCodeRepository.consumeValidByStateHash(stateHash);

    if (!consumed) {
      this._logger.warn(AUTH_LOG_MESSAGES.DESKTOP_CODE_REJECTED);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    return this.completeExchange(consumed);
  }

  private async consumeByCode(rawCode: string, codeVerifier?: string): Promise<DesktopAuthCodeEntity> {
    const codeHash = this._tokenService.hashToken(rawCode);

    const consumed = await this._desktopAuthCodeRepository.consumeValidByCodeHash(codeHash);

    if (!consumed) {
      this._logger.warn(AUTH_LOG_MESSAGES.DESKTOP_CODE_REJECTED);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    if (consumed.codeChallenge && codeVerifier && !this._tokenService.verifyPkceChallenge(codeVerifier, consumed.codeChallenge)) {
      this._logger.warn(AUTH_LOG_MESSAGES.DESKTOP_CODE_REJECTED);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    return consumed;
  }

  private async completeExchange(consumed: DesktopAuthCodeEntity): Promise<IExchangeDesktopCodeResponseDTO> {
    const user = await this._authRepository.findById(consumed.userId);

    if (!user) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const { accessToken, refreshToken } = await issueAuthTokenPair(user, this._tokenService, this._refreshTokenRepository);

    this._logger.info(AUTH_LOG_MESSAGES.DESKTOP_CODE_EXCHANGED, { userId: user.id });

    return AuthMapper.toExchangeDesktopCodeResponseDTO(user, accessToken, refreshToken);
  }
}
