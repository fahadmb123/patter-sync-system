import type { IResetPasswordRequestDTO } from '../../dtos/auth/request/reset-password.request.dto';
import type { IResetPasswordResponseDTO } from '../../dtos/auth/response/reset-password.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';

export class ResetPasswordUseCase
  implements IUseCase<IResetPasswordRequestDTO, IResetPasswordResponseDTO>
{
  public async execute(
    _request: IResetPasswordRequestDTO,
  ): Promise<IResetPasswordResponseDTO> {
    ApplicationError.notImplemented('Reset-password flow');
  }
}
