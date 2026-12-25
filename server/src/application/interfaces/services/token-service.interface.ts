import type { UserRole } from '../../../domain/enums/user-role.enum';

export interface ITokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface ITokenService {
  sign(payload: ITokenPayload): string;

  verify(token: string): ITokenPayload;
}
