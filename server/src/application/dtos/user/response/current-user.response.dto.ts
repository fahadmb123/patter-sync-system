import type { IAuthResponseCode, IAuthUserDTO } from '../../auth/response/auth-response-code.interface';

export interface ICurrentUserResponseData {
  user: IAuthUserDTO;
}

export interface ICurrentUserResponseDTO extends IAuthResponseCode<ICurrentUserResponseData> {}
