import bcrypt from 'bcryptjs';
import type { IPasswordHasher } from '../../application/interfaces/services/password-hasher.interface';
import { envConfig } from '../../config/env.config';

export class BcryptPasswordHasher implements IPasswordHasher {
  constructor(private readonly saltRounds: number = envConfig.BCRYPT_SALT_ROUNDS) {}

  public async hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  public async compare(plainText: string, digest: string): Promise<boolean> {
    return bcrypt.compare(plainText, digest);
  }
}
