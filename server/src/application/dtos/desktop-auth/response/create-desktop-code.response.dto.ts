import type { IAuthResponseCode } from '../../auth/response/auth-response-code.interface';

export interface ICreateDesktopCodeResponseData {
  code: string;
}

export interface ICreateDesktopCodeResponseDTO
  extends IAuthResponseCode<ICreateDesktopCodeResponseData> {}
