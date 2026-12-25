import type { UserRole } from '../../../../domain/enums/user-role.enum';
import type { HttpStatusCode } from '../../../../shared/constants/http-status';

export interface IAuthResponseCode<TData = unknown> {
  statusCode: HttpStatusCode;
  success: boolean;
  message: string;
  data: TData;
}

export interface IAuthUserDTO {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: string;
}
