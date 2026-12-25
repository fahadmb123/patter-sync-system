import type { IAuthResponseCode, IAuthUserDTO } from './auth-response-code.interface';

export interface ISignUpResponseData {
  user: IAuthUserDTO;
}

export interface ISignUpResponseDTO extends IAuthResponseCode<ISignUpResponseData> {}
