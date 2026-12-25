import { inject, injectable } from 'tsyringe';
import type { IRefreshTokenRepository } from '../../../domain/repositories/data-repository-interfaces/refresh-token.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { ILogoutRequestDTO } from '../../dtos/auth/request/logout.request.dto';
import type { ILogoutResponseDTO } from '../../dtos/auth/response/logout.response.dto';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class LogoutUseCase implements IUseCase<ILogoutRequestDTO, ILogoutResponseDTO> {
  constructor(
    @inject(DI_TOKENS.RefreshTokenRepository) private readonly refreshTokenRepository: IRefreshTokenRepository,
    @inject(DI_TOKENS.TokenService) private readonly tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly logger: ILogger,
  ) {}

  public async execute(request: ILogoutRequestDTO): Promise<ILogoutResponseDTO> {
    const rawToken = request.refreshToken?.trim();

    if (rawToken) await this.refreshTokenRepository.revokeByTokenHash(this.tokenService.hashToken(rawToken));

    this.logger.info(AUTH_LOG_MESSAGES.LOGOUT_COMPLETED);

    return AuthMapper.toLogoutResponseDTO();
  }
}
