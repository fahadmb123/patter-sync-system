import { randomUUID } from 'node:crypto';
import { UserEntity, type UserProps } from '../../domain/entities/user/user.entity';
import { UserRole } from '../../domain/enums/user-role.enum';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';
import { AUTH_SUCCESS_MESSAGES } from '../../shared/constants/messages/success/auth.success-messages';
import type { ISignUpRequestDTO } from '../dtos/auth/request/sign-up.request.dto';
import type { IAuthUserDTO } from '../dtos/auth/response/auth-response-code.interface';
import type { ICreateDesktopCodeResponseDTO } from '../dtos/desktop-auth/response/create-desktop-code.response.dto';
import type { IExchangeDesktopCodeResponseDTO } from '../dtos/desktop-auth/response/exchange-desktop-code.response.dto';
import type { ICurrentUserResponseDTO } from '../dtos/user/response/current-user.response.dto';
import type { IForgotPasswordResponseDTO } from '../dtos/auth/response/forgot-password.response.dto';
import type { ILogoutResponseDTO } from '../dtos/auth/response/logout.response.dto';
import type { IRefreshTokenResponseDTO } from '../dtos/auth/response/refresh-token.response.dto';
import type { IResendVerificationResponseDTO } from '../dtos/auth/response/resend-verification.response.dto';
import type { IResetPasswordResponseDTO } from '../dtos/auth/response/reset-password.response.dto';
import type { ISignInResponseDTO } from '../dtos/auth/response/sign-in.response.dto';
import type { ISignUpResponseDTO } from '../dtos/auth/response/sign-up.response.dto';
import type { IVerifyEmailResponseDTO } from '../dtos/auth/response/verify-email.response.dto';
import type { IVerifyResetTokenResponseDTO } from '../dtos/auth/response/verify-reset-token.response.dto';

export interface UserPersistenceRecord {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole | `${UserRole}`;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AuthMapper {
  public static toDomain(dto: ISignUpRequestDTO, passwordHash: string, id?: string): UserEntity;
  public static toDomain(record: UserPersistenceRecord): UserEntity;
  public static toDomain(
    input: ISignUpRequestDTO | UserPersistenceRecord,
    passwordHash?: string,
    id: string = randomUUID(),
  ): UserEntity {
    if (passwordHash !== undefined) {
      const { fullName, email } = input as ISignUpRequestDTO;
      return UserEntity.create({ id, fullName, email, passwordHash });
    }

    const record = input as UserPersistenceRecord;
    return UserEntity.reconstitute({
      ...record,
      role: record.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER,
    });
  }

  public static toPersistence(entity: UserEntity): UserProps { return entity.toObject(); }

  public static toDTO(entity: UserEntity): IAuthUserDTO {
    return {
      id: entity.id,
      fullName: entity.fullName,
      email: entity.email,
      role: entity.role,
      isEmailVerified: entity.isEmailVerified,
      createdAt: entity.createdAt.toISOString(),
    };
  }

  public static toSignUpResponseDTO(
    entity: UserEntity,
    message: string = AUTH_SUCCESS_MESSAGES.SIGN_UP_SUCCESS,
    statusCode: HttpStatusCode = HTTP_STATUS.CREATED,
  ): ISignUpResponseDTO {
    return AuthMapper.toUserEnvelope(entity, message, statusCode);
  }

  public static toSignInResponseDTO(
    entity: UserEntity,
    message: string = AUTH_SUCCESS_MESSAGES.SIGN_IN_SUCCESS,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): ISignInResponseDTO {
    return AuthMapper.toUserEnvelope(entity, message, statusCode);
  }

  public static toCurrentUserResponseDTO(
    entity: UserEntity,
    message: string = AUTH_SUCCESS_MESSAGES.SESSION_FETCHED,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): ICurrentUserResponseDTO {
    return AuthMapper.toUserEnvelope(entity, message, statusCode);
  }

  public static toRefreshTokenResponseDTO(
    entity: UserEntity,
    tokens?: { accessToken: string; refreshToken: string },
    message: string = AUTH_SUCCESS_MESSAGES.TOKEN_REFRESHED,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IRefreshTokenResponseDTO {
    return {
      statusCode,
      success: true,
      message,
      data: {
        user: AuthMapper.toDTO(entity),
        ...(tokens ? { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken } : {}),
      },
    };
  }

  public static toCreateDesktopCodeResponseDTO(
    code: string,
    message: string = AUTH_SUCCESS_MESSAGES.DESKTOP_CODE_CREATED,
    statusCode: HttpStatusCode = HTTP_STATUS.CREATED,
  ): ICreateDesktopCodeResponseDTO {
    return { statusCode, success: true, message, data: { code } };
  }

  public static toExchangeDesktopCodeResponseDTO(
    entity: UserEntity,
    accessToken: string,
    refreshToken: string,
    message: string = AUTH_SUCCESS_MESSAGES.DESKTOP_EXCHANGE_SUCCESS,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IExchangeDesktopCodeResponseDTO {
    return {
      statusCode,
      success: true,
      message,
      data: { status: 'AUTHORIZED', user: AuthMapper.toDTO(entity), accessToken, refreshToken },
    };
  }

  public static toDesktopAuthPendingResponseDTO(
    message: string = AUTH_SUCCESS_MESSAGES.DESKTOP_AUTH_PENDING,
    statusCode: HttpStatusCode = HTTP_STATUS.ACCEPTED,
  ): IExchangeDesktopCodeResponseDTO {
    return { statusCode, success: true, message, data: { status: 'PENDING' } };
  }

  public static toLogoutResponseDTO(
    message: string = AUTH_SUCCESS_MESSAGES.LOGOUT_SUCCESS,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): ILogoutResponseDTO {
    return { statusCode, success: true, message, data: null };
  }

  public static toForgotPasswordResponseDTO(
    email: string,
    message: string = AUTH_SUCCESS_MESSAGES.PASSWORD_RESET_LINK_SENT,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IForgotPasswordResponseDTO {
    return { statusCode, success: true, message, data: { email, sent: true } };
  }

  public static toVerifyResetTokenResponseDTO(
    message: string = AUTH_SUCCESS_MESSAGES.RESET_TOKEN_VALID,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IVerifyResetTokenResponseDTO {
    return { statusCode, success: true, message, data: { valid: true } };
  }

  public static toResetPasswordResponseDTO(
    message: string = AUTH_SUCCESS_MESSAGES.PASSWORD_RESET_SUCCESS,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IResetPasswordResponseDTO {
    return { statusCode, success: true, message, data: { updated: true } };
  }

  public static toVerifyEmailResponseDTO(
    email: string,
    verified: boolean = true,
    message: string = AUTH_SUCCESS_MESSAGES.EMAIL_VERIFIED,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IVerifyEmailResponseDTO {
    return { statusCode, success: true, message, data: { email, verified } };
  }

  public static toResendVerificationResponseDTO(
    email: string,
    message: string = AUTH_SUCCESS_MESSAGES.VERIFICATION_LINK_SENT,
    statusCode: HttpStatusCode = HTTP_STATUS.OK,
  ): IResendVerificationResponseDTO {
    return { statusCode, success: true, message, data: { email, sent: true } };
  }

  private static toUserEnvelope(
    entity: UserEntity,
    message: string,
    statusCode: HttpStatusCode,
  ) {
    return { statusCode, success: true, message, data: { user: AuthMapper.toDTO(entity) } };
  }
}
