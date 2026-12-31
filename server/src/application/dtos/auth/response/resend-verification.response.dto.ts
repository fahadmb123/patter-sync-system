import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IResendVerificationResponseData {
  email: string;
  sent: boolean;
}

export interface IResendVerificationResponseDTO
  extends IAuthResponseCode<IResendVerificationResponseData> {}
