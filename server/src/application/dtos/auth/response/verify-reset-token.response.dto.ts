import type { IAuthResponseCode } from './auth-response-code.interface';

export interface IVerifyResetTokenResponseData {
  valid: boolean;
}

export interface IVerifyResetTokenResponseDTO
  extends IAuthResponseCode<IVerifyResetTokenResponseData> {}
