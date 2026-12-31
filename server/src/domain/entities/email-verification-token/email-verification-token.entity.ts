export interface EmailVerificationTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export interface CreateEmailVerificationTokenInput {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export class EmailVerificationTokenEntity {
  private readonly props: EmailVerificationTokenProps;

  private constructor(props: EmailVerificationTokenProps) {
    this.props = props;
  }

  public static create(input: CreateEmailVerificationTokenInput): EmailVerificationTokenEntity {
    return new EmailVerificationTokenEntity({
      id: input.id,
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      consumedAt: null,
      createdAt: new Date(),
    });
  }

  public static reconstitute(props: EmailVerificationTokenProps): EmailVerificationTokenEntity {
    return new EmailVerificationTokenEntity(props);
  }

  public get id(): string { return this.props.id; }

  public get userId(): string { return this.props.userId; }

  public get tokenHash(): string { return this.props.tokenHash; }

  public get expiresAt(): Date { return this.props.expiresAt; }

  public get consumedAt(): Date | null { return this.props.consumedAt; }

  public get createdAt(): Date { return this.props.createdAt; }

  public isExpired(now: Date = new Date()): boolean { return this.props.expiresAt.getTime() <= now.getTime(); }

  public isConsumed(): boolean { return this.props.consumedAt !== null; }

  public toObject(): EmailVerificationTokenProps { return { ...this.props }; }
}
