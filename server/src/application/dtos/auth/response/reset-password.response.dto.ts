import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IResetPasswordResponseData {
  updated: boolean;
}

export interface IResetPasswordResponseDTO
  extends IAuthResponseCode<IResetPasswordResponseData> {}
