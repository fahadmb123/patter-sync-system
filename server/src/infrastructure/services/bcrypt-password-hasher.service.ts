import bcrypt from 'bcryptjs';
import { inject, injectable } from 'tsyringe';
import type { IPasswordHasher } from '../../application/interfaces/services/password-hasher.interface';
import { envConfig } from '../../config/env.config';
import { DI_TOKENS } from '../../shared/constants/di-tokens';

@injectable()
export class BcryptPasswordHasher implements IPasswordHasher {
  constructor(
    @inject(DI_TOKENS.BcryptSaltRounds)
    private readonly saltRounds: number = envConfig.BCRYPT_SALT_ROUNDS,
  ) {}

  public async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  public async compare(plainText: string, digest: string): Promise<boolean> {
    return bcrypt.compare(plainText, digest);
  }
}
