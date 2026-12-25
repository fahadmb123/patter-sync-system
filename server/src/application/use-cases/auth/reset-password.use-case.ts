import { injectable } from 'tsyringe';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IResetPasswordRequestDTO } from '../../dtos/auth/request/reset-password.request.dto';
import type { IResetPasswordResponseDTO } from '../../dtos/auth/response/reset-password.response.dto';
import { ApplicationError } from '../../errors/application.error';

@injectable()
export class ResetPasswordUseCase
  implements IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO>
{
  public async execute(
    _request: IResetPasswordRequestDTO,
  ): Promise<IResetPasswordResponseDTO> {
    ApplicationError.notImplemented(
      AUTH_ERROR_MESSAGES.RESET_PASSWORD_NOT_IMPLEMENTED,
      AUTH_ERROR_CODES.NOT_IMPLEMENTED,
    );
  }
}
