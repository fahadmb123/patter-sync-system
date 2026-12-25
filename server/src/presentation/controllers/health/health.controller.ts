import type { Request, Response } from 'express';
import { injectable } from 'tsyringe';
import { AUTH_SUCCESS_MESSAGES } from '../../../shared/constants/messages/success/auth.success-messages';
import { BaseController } from '../base.controller';

@injectable()
export class HealthController extends BaseController {
  protected executeImpl(_req: Request, res: Response): void {
    this.ok(
      res,
      {
        service: 'pattersync-server',
        timestamp: new Date().toISOString(),
      },
      AUTH_SUCCESS_MESSAGES.HEALTH_OK,
    );
  }
}
