import type { IAuthResponseCode, IAuthUserDTO } from '../../auth/response/auth-response-code.interface';

export interface IExchangeDesktopCodeResponseData {
  status: 'AUTHORIZED' | 'PENDING';
  user?: IAuthUserDTO;
  accessToken?: string;
  refreshToken?: string;
}

export interface IExchangeDesktopCodeResponseDTO
  extends IAuthResponseCode<IExchangeDesktopCodeResponseData> {}
