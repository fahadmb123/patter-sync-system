import type { IAuthResponseCode, IAuthUserDTO } from './auth-response-code.interface';

export interface IExchangeDesktopCodeResponseData {
  user: IAuthUserDTO;
  accessToken: string;
  refreshToken: string;
}

export interface IExchangeDesktopCodeResponseDTO
  extends IAuthResponseCode<IExchangeDesktopCodeResponseData> {}
