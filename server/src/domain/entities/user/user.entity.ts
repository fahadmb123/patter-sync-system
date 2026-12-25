import { AUTH_ERROR_CODES } from '../../../shared/constants/error-codes/auth.error-codes';
import { AUTH_ERROR_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import { UserRole } from '../../enums/user-role.enum';
import { ValidationError } from '../../errors/domain.error';

export interface UserProps {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserProps {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
  isEmailVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class UserEntity {
  private readonly props: UserProps;

  private constructor(props: UserProps) {
    this.props = props;
  }

  public static normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  public static create(input: CreateUserProps): UserEntity {
    const trimmedName = input.fullName.trim();
    const normalizedEmail = UserEntity.normalizeEmail(input.email);

    if (trimmedName.length < 2) {
      throw new ValidationError(
        AUTH_ERROR_MESSAGES.FULL_NAME_REQUIRED,
        AUTH_ERROR_CODES.INVALID_INPUT,
      );
    }

    if (!SIMPLE_EMAIL_PATTERN.test(normalizedEmail)) {
      throw new ValidationError(
        AUTH_ERROR_MESSAGES.INVALID_EMAIL,
        AUTH_ERROR_CODES.INVALID_INPUT,
      );
    }

    if (!input.passwordHash || input.passwordHash.trim().length === 0) {
      throw new ValidationError(
        AUTH_ERROR_MESSAGES.WEAK_PASSWORD,
        AUTH_ERROR_CODES.INVALID_INPUT,
      );
    }

    const now = new Date();
    return new UserEntity({
      id: input.id,
      fullName: trimmedName,
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      role: input.role ?? UserRole.USER,
      isEmailVerified: input.isEmailVerified ?? false,
      createdAt: input.createdAt ?? now,
      updatedAt: input.updatedAt ?? now,
    });
  }

  public static reconstitute(props: UserProps): UserEntity {
    return new UserEntity({ ...props });
  }

  public get id(): string {
    return this.props.id;
  }

  public get fullName(): string {
    return this.props.fullName;
  }

  public get email(): string {
    return this.props.email;
  }

  public get passwordHash(): string {
    return this.props.passwordHash;
  }

  public get role(): UserRole {
    return this.props.role;
  }

  public get isEmailVerified(): boolean {
    return this.props.isEmailVerified;
  }

  public get createdAt(): Date {
    return this.props.createdAt;
  }

  public get updatedAt(): Date {
    return this.props.updatedAt;
  }

  public toObject(): UserProps {
    return { ...this.props };
  }
}
