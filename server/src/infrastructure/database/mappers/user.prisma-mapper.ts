import type { Prisma, User as PrismaUserModel, UserRole as PrismaUserRole } from '@prisma/client';
import type { IAuthUserDTO } from '../../../application/dtos/auth/response/auth-response-code.interface';
import { AuthMapper } from '../../../application/mappers/auth.mapper';
import { UserEntity } from '../../../domain/entities/user/user.entity';
import { UserRole } from '../../../domain/enums/user-role.enum';

export class UserPrismaMapper {

  public static toDomain(record: PrismaUserModel): UserEntity {
    return UserEntity.reconstitute({
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      passwordHash: record.passwordHash,
      role: UserPrismaMapper.mapRoleToDomain(record.role),
      isEmailVerified: record.isEmailVerified,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  public static toPersistence(entity: UserEntity): Prisma.UserCreateInput {
    const props = AuthMapper.toPersistence(entity);
    return {
      id: props.id,
      fullName: props.fullName,
      email: props.email,
      passwordHash: props.passwordHash,
      role: props.role,
      isEmailVerified: props.isEmailVerified,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    };
  }

  public static toDTO(entity: UserEntity): IAuthUserDTO {
    return AuthMapper.toDTO(entity);
  }

  private static mapRoleToDomain(role: PrismaUserRole): UserRole {
    return role === 'ADMIN' ? UserRole.ADMIN : UserRole.USER;
  }
}
