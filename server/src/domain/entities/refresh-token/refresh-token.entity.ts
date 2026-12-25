export interface RefreshTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  createdAt: Date;
}

export interface CreateRefreshTokenInput {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export class RefreshTokenEntity {
  private readonly props: RefreshTokenProps;

  private constructor(props: RefreshTokenProps) {
    this.props = props;
  }

  public static create(input: CreateRefreshTokenInput): RefreshTokenEntity {
    return new RefreshTokenEntity({
      id: input.id,
      userId: input.userId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    });
  }

  public static reconstitute(props: RefreshTokenProps): RefreshTokenEntity { return new RefreshTokenEntity(props); }

  public get id(): string { return this.props.id; }

  public get userId(): string { return this.props.userId; }

  public get tokenHash(): string { return this.props.tokenHash; }

  public get expiresAt(): Date { return this.props.expiresAt; }

  public get revokedAt(): Date | null { return this.props.revokedAt; }

  public get createdAt(): Date { return this.props.createdAt; }

  public isExpired(now: Date = new Date()): boolean { return this.props.expiresAt.getTime() <= now.getTime(); }

  public isRevoked(): boolean { return this.props.revokedAt !== null; }

  public isActive(now: Date = new Date()): boolean { return !this.isRevoked() && !this.isExpired(now); }

  public toObject(): RefreshTokenProps { return { ...this.props }; }
}
