import type { IAuthResponseCode, IAuthUserDTO } from './auth-response-code.interface';

export interface ISignInResponseData {
  user: IAuthUserDTO;
  accessToken: string;
}

export interface ISignInResponseDTO extends IAuthResponseCode<ISignInResponseData> {}
