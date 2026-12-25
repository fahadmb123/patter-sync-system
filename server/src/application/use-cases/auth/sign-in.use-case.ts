import type { ISignInRequestDTO } from '../../dtos/auth/request/sign-in.request.dto';
import type { ISignInResponseDTO } from '../../dtos/auth/response/sign-in.response.dto';
import { ApplicationError } from '../../errors/application.error';
import type { IUseCase } from '../../../shared/interfaces/use-case.interface';

export class SignInUseCase implements IUseCase<ISignInRequestDTO, ISignInResponseDTO> {
  public async execute(_request: ISignInRequestDTO): Promise<ISignInResponseDTO> {
    ApplicationError.notImplemented('Sign-in flow');
  }
}
