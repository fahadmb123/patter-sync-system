import type { DesktopAuthCodeEntity } from '../../entities/desktop-auth-code/desktop-auth-code.entity';

export interface IDesktopAuthCodeRepository {
  create(entry: DesktopAuthCodeEntity): Promise<DesktopAuthCodeEntity>;

  consumeValidByCodeHash(codeHash: string, now?: Date): Promise<DesktopAuthCodeEntity | null>;
}
