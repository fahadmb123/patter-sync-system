import type { IForgotPasswordRequestDTO } from '../../dtos/auth/request/forgot-password.request.dto';
import type { IForgotPasswordResponseDTO } from '../../dtos/auth/response/forgot-password.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';

export class ForgotPasswordUseCase
  implements IUseCase<IForgotPasswordRequestDTO, IForgotPasswordResponseDTO>
{
  public async execute(
    _request: IForgotPasswordRequestDTO,
  ): Promise<IForgotPasswordResponseDTO> {
    ApplicationError.notImplemented('Forgot-password flow');
  }
}
