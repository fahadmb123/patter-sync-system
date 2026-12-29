import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IForgotPasswordResponseData {
  email: string;
  sent: boolean;
}

export interface IForgotPasswordResponseDTO
  extends IAuthResponseCode<IForgotPasswordResponseData> {}
