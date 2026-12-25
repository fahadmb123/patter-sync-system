import { injectable } from 'tsyringe';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IForgotPasswordRequestDTO } from '../../dtos/auth/request/forgot-password.request.dto';
import type { IForgotPasswordResponseDTO } from '../../dtos/auth/response/forgot-password.response.dto';
import { ApplicationError } from '../../errors/application.error';

@injectable()
export class ForgotPasswordUseCase
  implements IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO>
{
  public async execute(
    _request: IForgotPasswordRequestDTO,
  ): Promise<IForgotPasswordResponseDTO> {
    ApplicationError.notImplemented(
      AUTH_ERROR_MESSAGES.FORGOT_PASSWORD_NOT_IMPLEMENTED,
      AUTH_ERROR_CODES.NOT_IMPLEMENTED,
    );
  }
}
