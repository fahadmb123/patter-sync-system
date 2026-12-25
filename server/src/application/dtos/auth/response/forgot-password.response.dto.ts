import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IForgotPasswordResponseData {
  email: string;
}

export interface IForgotPasswordResponseDTO
  extends IAuthResponseCode<IForgotPasswordResponseData> {}
