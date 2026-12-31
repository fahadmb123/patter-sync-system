import type { UserEntity } from '../../entities/user/user.entity';

export interface IAuthRepository {

  findByEmail(email: string): Promise<UserEntity | null>;

  findById(id: string): Promise<UserEntity | null>;

  existsByEmail(email: string): Promise<boolean>;

  create(user: UserEntity): Promise<UserEntity>;

  markEmailVerified(id: string): Promise<UserEntity>;

  deleteById(id: string): Promise<void>;

  updatePasswordHash(id: string, passwordHash: string): Promise<UserEntity>;
}
