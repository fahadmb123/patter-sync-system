import { inject, injectable } from 'tsyringe';
import { createLogger, format, transports, type Logger } from 'winston';
import type { ILogger, LogMeta } from '../../application/interfaces/services/logger.interface';
import { envConfig } from '../../config/env.config';
import { DI_TOKENS } from '../../shared/constants/di-tokens';

const devFormat = format.combine(
  format.colorize(),
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.printf(({ timestamp, level, message, ...meta }) => {
    const extra = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
    return `[${String(timestamp)}] ${String(level)}: ${String(message)}${extra}`;
  }),
);

const prodFormat = format.combine(format.timestamp(), format.json());

@injectable()
export class WinstonLogger implements ILogger {
  private readonly logger: Logger;

  constructor(@inject(DI_TOKENS.LogLevel) level: string = envConfig.LOG_LEVEL) {
    this.logger = createLogger({
      level,
      format: envConfig.NODE_ENV === 'production' ? prodFormat : devFormat,
      transports: [new transports.Console()],
    });
  }

  public info(message: string, meta?: LogMeta): void {
    this.logger.info(message, meta);
  }

  public warn(message: string, meta?: LogMeta): void {
    this.logger.warn(message, meta);
  }

  public error(message: string, meta?: LogMeta): void {
    this.logger.error(message, meta);
  }

  public debug(message: string, meta?: LogMeta): void {
    this.logger.debug(message, meta);
  }
}

export const appLogger = new WinstonLogger();
