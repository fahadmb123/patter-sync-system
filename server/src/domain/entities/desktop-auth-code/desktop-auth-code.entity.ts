export interface DesktopAuthCodeProps {
  id: string;
  userId: string;
  codeHash: string;
  stateHash: string | null;
  codeChallenge: string | null;
  expiresAt: Date;
  consumedAt: Date | null;
  createdAt: Date;
}

export interface CreateDesktopAuthCodeInput {
  id: string;
  userId: string;
  codeHash: string;
  stateHash?: string | null;
  codeChallenge?: string | null;
  expiresAt: Date;
}

export class DesktopAuthCodeEntity {
  private readonly props: DesktopAuthCodeProps;

  private constructor(props: DesktopAuthCodeProps) {
    this.props = props;
  }

  public static create(input: CreateDesktopAuthCodeInput): DesktopAuthCodeEntity {
    return new DesktopAuthCodeEntity({
      id: input.id,
      userId: input.userId,
      codeHash: input.codeHash,
      stateHash: input.stateHash ?? null,
      codeChallenge: input.codeChallenge ?? null,
      expiresAt: input.expiresAt,
      consumedAt: null,
      createdAt: new Date(),
    });
  }

  public static reconstitute(props: DesktopAuthCodeProps): DesktopAuthCodeEntity { return new DesktopAuthCodeEntity(props); }

  public get id(): string { return this.props.id; }

  public get userId(): string { return this.props.userId; }

  public get codeHash(): string { return this.props.codeHash; }

  public get stateHash(): string | null { return this.props.stateHash; }

  public get codeChallenge(): string | null { return this.props.codeChallenge; }

  public get expiresAt(): Date { return this.props.expiresAt; }

  public get consumedAt(): Date | null { return this.props.consumedAt; }

  public get createdAt(): Date { return this.props.createdAt; }

  public isExpired(now: Date = new Date()): boolean { return this.props.expiresAt.getTime() <= now.getTime(); }

  public isConsumed(): boolean { return this.props.consumedAt !== null; }

  public toObject(): DesktopAuthCodeProps { return { ...this.props }; }
}
