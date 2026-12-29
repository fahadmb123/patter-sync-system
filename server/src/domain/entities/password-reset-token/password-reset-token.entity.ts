export interface PasswordResetTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export interface CreatePasswordResetTokenInput {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export class PasswordResetTokenEntity {
  private readonly props: PasswordResetTokenProps;

  private constructor(props: PasswordResetTokenProps) {
    this.props = props;
  }

  public static create(input: CreatePasswordResetTokenInput): PasswordResetTokenEntity {
    return new PasswordResetTokenEntity({
      id: input.id,
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      consumedAt: null,
      createdAt: new Date(),
    });
  }

  public static reconstitute(props: PasswordResetTokenProps): PasswordResetTokenEntity {
    return new PasswordResetTokenEntity(props);
  }

  public get id(): string { return this.props.id; }

  public get userId(): string { return this.props.userId; }

  public get tokenHash(): string { return this.props.tokenHash; }

  public get expiresAt(): Date { return this.props.expiresAt; }

  public get consumedAt(): Date | null { return this.props.consumedAt; }

  public get createdAt(): Date { return this.props.createdAt; }

  public isExpired(now: Date = new Date()): boolean { return this.props.expiresAt.getTime() <= now.getTime(); }

  public isConsumed(): boolean { return this.props.consumedAt !== null; }

  public toObject(): PasswordResetTokenProps { return { ...this.props }; }
}
