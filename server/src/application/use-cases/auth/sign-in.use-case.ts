import { injectable } from 'tsyringe';
import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';
import type { ISignInRequestDTO } from '../../dtos/auth/request/sign-in.request.dto';
import type { ISignInResponseDTO } from '../../dtos/auth/response/sign-in.response.dto';
import { ApplicationError } from '../../errors/application.error';

@injectable()
export class SignInUseCase implements IUseCase<ISignInRequestDTO, ISignInResponseDTO> {
  public async execute(_request: ISignInRequestDTO): Promise<ISignInResponseDTO> {
    ApplicationError.notImplemented(
      AUTH_ERROR_MESSAGES.SIGN_IN_NOT_IMPLEMENTED,
      AUTH_ERROR_CODES.NOT_IMPLEMENTED,
    );
  }
}
