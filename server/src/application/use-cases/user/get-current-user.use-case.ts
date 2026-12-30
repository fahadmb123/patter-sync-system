import { inject, injectable } from 'tsyringe';
import type { IAuthRepository } from '../../../domain/repositories/data-repository-interfaces/auth.repository.interface';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IGetCurrentUserRequestDTO } from '../../dtos/user/request/get-current-user.request.dto';
import type { ICurrentUserResponseDTO } from '../../dtos/user/response/current-user.response.dto';
import { ApplicationError } from '../../errors/application.error';
import { AuthMapper } from '../../mappers/auth.mapper';

@injectable()
export class GetCurrentUserUseCase implements IUseCase<IGetCurrentUserRequestDTO, ICurrentUserResponseDTO> {
  constructor(@inject(DI_TOKENS.AuthRepository) private readonly _authRepository: IAuthRepository) {}

  public async execute(request: IGetCurrentUserRequestDTO): Promise<ICurrentUserResponseDTO> {
    const user = await this._authRepository.findById(request.userId);

    if (!user) {
      ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.INVALID_OR_EXPIRED_TOKEN, AUTH_ERROR_CODES.UNAUTHORIZED);
    }

    return AuthMapper.toCurrentUserResponseDTO(user);
  }
}
