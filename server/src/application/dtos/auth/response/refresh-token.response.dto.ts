import type { IAuthResponseCode, IAuthUserDTO } from './auth-response-code.interface';

export interface IRefreshTokenResponseData {
  user: IAuthUserDTO;
  accessToken?: string;
  refreshToken?: string;
}

export interface IRefreshTokenResponseDTO extends IAuthResponseCode<IRefreshTokenResponseData> {}

export interface IRefreshTokenResult {
  accessToken: string;
  refreshToken: string;
  response: IRefreshTokenResponseDTO;
}
