import pino, { type DestinationStream, type Logger } from 'pino';
import pinoPretty from 'pino-pretty';
import { inject, injectable } from 'tsyringe';
import type { ILogger, LogMeta } from '../../application/interfaces/services/logger.interface';
import { envConfig } from '../../config/env.config';
import { DI_TOKENS } from '../../shared/constants/di-tokens';

function createPrettyStream(): DestinationStream | undefined {
  if (envConfig.NODE_ENV === 'production') {
    return undefined;
  }

  return pinoPretty({
    colorize: true,
    translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
    ignore: 'pid,hostname',
  });
}

@injectable()
export class PinoLogger implements ILogger {
  private readonly logger: Logger;

  constructor(@inject(DI_TOKENS.LogLevel) level: string = envConfig.LOG_LEVEL) {
    const stream = createPrettyStream();
    this.logger = stream ? pino({ level }, stream) : pino({ level });
  }

  public info(message: string, meta?: LogMeta): void {
    this.writeLog('info', message, meta);
  }

  public warn(message: string, meta?: LogMeta): void {
    this.writeLog('warn', message, meta);
  }

  public error(message: string, meta?: LogMeta): void {
    this.writeLog('error', message, meta);
  }

  public debug(message: string, meta?: LogMeta): void {
    this.writeLog('debug', message, meta);
  }

  private writeLog(
    level: 'info' | 'warn' | 'error' | 'debug',
    message: string,
    meta?: LogMeta,
  ): void {
    if (meta) {
      this.logger[level](meta, message);
      return;
    }
    this.logger[level](message);
  }
}

export const appLogger = new PinoLogger();
