import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IVerifyEmailResponseData {
  email: string;
  verified: boolean;
}

export interface IVerifyEmailResponseDTO extends IAuthResponseCode<IVerifyEmailResponseData> {}
