import { randomBytes } from 'node:crypto';
import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import type { IDesktopAuthCodeRepository } from '../../../domain/repositories/data-repository-interfaces/desktop-auth-code.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import {
  AUTH_ERROR_MESSAGES,
  AUTH_LOG_MESSAGES,
  AUTH_VALIDATION_RULES,
} from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { ICreateDesktopCodeRequestDTO } from '../../dtos/desktop-auth/request/create-desktop-code.request.dto';
import type { ICreateDesktopCodeResponseDTO } from '../../dtos/desktop-auth/response/create-desktop-code.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { ILogger } from '../../interfaces/services/logger.interface';
import type { ITokenService } from '../../interfaces/services/token-service.interface';
import { AuthMapper } from '../../mappers/auth.mapper';
import { DesktopAuthCodeMapper } from '../../mappers/desktop-auth-code.mapper';

@injectable()
export class CreateDesktopAuthCodeUseCase
  implements IUseCase<ICreateDesktopCodeRequestDTO, ICreateDesktopCodeResponseDTO>
{
  constructor(
    @inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository,
    @inject(DI_TOKENS.DesktopAuthCodeRepository)
    private readonly _desktopAuthCodeRepository: IDesktopAuthCodeRepository,
    @inject(DI_TOKENS.TokenService) private readonly _tokenService: ITokenService,
    @inject(DI_TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  public async execute(request: ICreateDesktopCodeRequestDTO): Promise<ICreateDesktopCodeResponseDTO> {
    const user = await this._authRepository.findById(request.userId);

    if (!user) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.UNAUTHORIZED);
    }

    const rawCode = randomBytes(32).toString('base64url');

    const codeHash = this._tokenService.hashToken(rawCode);

    const stateHash = request.state?.trim() ? this._tokenService.hashToken(request.state.trim()) : null;

    const codeChallenge = request.codeChallenge?.trim() || null;

    const expiresAt = new Date(Date.now() + AUTH_VALIDATION_RULES.DESKTOP_CODE_TTL_MS);

    await this._desktopAuthCodeRepository.create(
      DesktopAuthCodeMapper.toDomain(user.id, codeHash, expiresAt, stateHash, codeChallenge),
    );

    this._logger.info(AUTH_LOG_MESSAGES.DESKTOP_CODE_CREATED, { userId: user.id });

    return AuthMapper.toCreateDesktopCodeResponseDTO(rawCode);
  }
}
