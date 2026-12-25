import type { IVerifyEmailRequestDTO } from '../../dtos/auth/request/verify-email.request.dto';
import type { IVerifyEmailResponseDTO } from '../../dtos/auth/response/verify-email.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';

export class VerifyEmailUseCase
  implements IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO>
{
  public async execute(
    _request: IVerifyEmailRequestDTO,
  ): Promise<IVerifyEmailResponseDTO> {
    ApplicationError.notImplemented('Email verification flow');
  }
}
