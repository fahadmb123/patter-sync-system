import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES, AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IExchangeDesktopCodeRequestDTO } from '../../dtos/auth/request/exchange-desktop-code.request.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../../dtos/auth/response/exchange-desktop-code.response.dto';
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
    @inject(DI_TOKENS.AuthRepository) private readonly authRepository: IAuthRepository,
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.DesktopAuthCodeRepository)
    private readonly desktopAuthCodeRepository: IDesktopAuthCodeRepository,
    @inject(DI_TOKENS.TokenService) private readonly tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly logger: ILogger,
  ) {}

  public async execute(request: IExchangeDesktopCodeRequestDTO): Promise<IExchangeDesktopCodeResponseDTO> {
    const rawCode = request.code.trim();

    if (!rawCode) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const codeHash = this.tokenService.hashToken(rawCode);

    const consumed = await this.desktopAuthCodeRepository.consumeValidByCodeHash(codeHash);

    if (!consumed) {
      this.logger.warn(AUTH_LOG_MESSAGES.DESKTOP_CODE_REJECTED);

      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const user = await this.authRepository.findById(consumed.userId);

    if (!user) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_DESKTOP_CODE, AUTH_ERROR_CODES.INVALID_DESKTOP_CODE);
    }

    const { accessToken, refreshToken } = await issueAuthTokenPair(user, this.tokenService, this.refreshTokenRepository);

    this.logger.info(AUTH_LOG_MESSAGES.DESKTOP_CODE_EXCHANGED, { userId: user.id });

    return AuthMapper.toExchangeDesktopCodeResponseDTO(user, accessToken, refreshToken);
  }
}
