import type { DesktopAuthCodeEntity } from '../../entities/desktop-auth-code/desktop-auth-code.entity';

export interface IDesktopAuthCodeRepository {
  create(entry: DesktopAuthCodeEntity): Promise<DesktopAuthCodeEntity>;

  findByStateHash(stateHash: string): Promise<DesktopAuthCodeEntity | null>;

  consumeValidByCodeHash(codeHash: string, now?: Date): Promise<DesktopAuthCodeEntity | null>;

  consumeValidByStateHash(stateHash: string, now?: Date): Promise<DesktopAuthCodeEntity | null>;
}
