import { injectable } from 'tsyringe';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { IVerifyEmailRequestDTO } from '../../dtos/auth/request/verify-email.request.dto';
import type { IVerifyEmailResponseDTO } from '../../dtos/auth/response/verify-email.response.dto';
import { ApplicationError } from '../../errors/application.error';

@injectable()
export class VerifyEmailUseCase
  implements IUseCase<IVerifyEmailRequestDTO, IVerifyEmailResponseDTO>
{
  public async execute(
    _request: IVerifyEmailRequestDTO,
  ): Promise<IVerifyEmailResponseDTO> {
    ApplicationError.notImplemented(
      AUTH_ERROR_MESSAGES.VERIFY_EMAIL_NOT_IMPLEMENTED,
      AUTH_ERROR_CODES.NOT_IMPLEMENTED,
    );
  }
}
