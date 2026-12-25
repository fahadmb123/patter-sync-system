import type { IAuthResponseCode, IAuthUserDTO } from './auth-response-code.interface';

export interface ISignInResponseData {
  user: IAuthUserDTO;
}

export interface ISignInResponseDTO extends IAuthResponseCode<ISignInResponseData> {}

export interface ISignInResult {
  accessToken: string;
  refreshToken: string;
  response: ISignInResponseDTO;
}
