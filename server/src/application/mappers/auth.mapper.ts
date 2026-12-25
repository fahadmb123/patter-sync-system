import { randomUUID } from 'node:crypto';
import { UserEntity, type UserProps } from '../../domain/entities/user/user.entity';
import { UserRole } from '../../domain/enums/user-role.enum';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';
import { AUTH_SUCCESS_MESSAGES } from '../../shared/constants/messages/success/auth.success-messages';
import type { ISignUpRequestDTO } from '../dtos/auth/request/sign-up.request.dto';
import type { IAuthUserDTO } from '../dtos/auth/response/auth-response-code.interface';
import type { ISignUpResponseDTO } from '../dtos/auth/response/sign-up.response.dto';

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
  public static toDomain(
    dto: ISignUpRequestDTO,
    passwordHash: string,
    id?: string,
  ): UserEntity;
  public static toDomain(record: UserPersistenceRecord): UserEntity;
  public static toDomain(
    input: ISignUpRequestDTO | UserPersistenceRecord,
    passwordHash?: string,
    id: string = randomUUID(),
  ): UserEntity {
    if (passwordHash !== undefined) {
      const dto = input as ISignUpRequestDTO;
      return UserEntity.create({
        id,
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
      });
    }

    const record = input as UserPersistenceRecord;
    return UserEntity.reconstitute({
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      passwordHash: record.passwordHash,
      role: record.role === UserRole.ADMIN ? UserRole.ADMIN : UserRole.USER,
      isEmailVerified: record.isEmailVerified,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  public static toPersistence(entity: UserEntity): UserProps {
    return entity.toObject();
  }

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
    return {
      statusCode,
      success: true,
      message,
      data: {
        user: AuthMapper.toDTO(entity),
      },
    };
  }
}
