import type { Response } from 'express';
import type { IAuthResponseCode } from '../../application/dtos/auth/response/auth-response-code.interface';
import type { HttpStatusCode } from '../../shared/constants/http-status';

export interface IErrorResponsePayload {
  statusCode: HttpStatusCode;
  success: false;
  code: string;
  message: string;
  details?: Record<string, unknown>;
  errors?: Record<string, string[]>;
}

export function sendApiResponse<TData>(
  res: Response,
  payload: IAuthResponseCode<TData>,
): void {
  res.status(payload.statusCode).json(payload);
}

export function sendErrorResponse(
  res: Response,
  payload: IErrorResponsePayload,
): void {
  res.status(payload.statusCode).json(payload);
}
