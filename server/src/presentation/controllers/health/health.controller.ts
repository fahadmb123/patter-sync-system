import type { Request, Response } from 'express';
import { HTTP_STATUS } from '../../../shared/constants/http-status';
import { sendApiResponse } from '../../responses/api-response';

export function handleHealthCheck(_req: Request, res: Response): void {
  sendApiResponse(res, {
    statusCode: HTTP_STATUS.OK,
    success: true,
    message: 'PatterSync server is healthy.',
    data: {
      service: 'pattersync-server',
      timestamp: new Date().toISOString(),
    },
  });
}
