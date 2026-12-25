import type { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import type { ILogger } from '../../../application/interfaces/services/logger.interface';
import {
  AUTH_COOKIE_NAME,
  buildClearAuthCookieOptions,
} from '../../../shared/constants/cookies/auth-cookie.constants';
import { DI_TOKENS } from '../../../shared/constants/di-tokens';
import { AUTH_LOG_MESSAGES } from '../../../shared/constants/messages/error/auth.error-messages';
import { AUTH_SUCCESS_MESSAGES } from '../../../shared/constants/messages/success/auth.success-messages';
import { BaseController } from '../base.controller';

@injectable()
export class LogoutController extends BaseController {
  constructor(@inject(DI_TOKENS.Logger) private readonly logger: ILogger) {
    super();
  }

  protected executeImpl(_req: Request, res: Response): void {
    this.clearCookie(res, AUTH_COOKIE_NAME, buildClearAuthCookieOptions());

    this.logger.info(AUTH_LOG_MESSAGES.LOGOUT_COMPLETED);

    this.ok(res, null, AUTH_SUCCESS_MESSAGES.LOGOUT_SUCCESS);
  }
}
