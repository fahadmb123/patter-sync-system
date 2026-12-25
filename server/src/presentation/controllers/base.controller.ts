import type { NextFunction, Request, Response } from 'express';
import type { IAuthResponseCode } from '../../application/dtos/auth/response/auth-response-code.interface';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';
import { AUTH_SUCCESS_MESSAGES } from '../../shared/constants/messages/success/auth.success-messages';
import {
  sendApiResponse,
  sendErrorResponse,
  type IErrorResponsePayload,
} from '../responses/api-response';

export abstract class BaseController {
  protected abstract executeImpl(req: Request, res: Response): Promise<void> | void;

  public handle = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      await this.executeImpl(req, res);
    } catch (error) {
      next(error);
    }
  };

  protected getBody<TBody>(req: Request): TBody {
    return req.body as TBody;
  }

  protected getParams<TParams = Record<string, string>>(req: Request): TParams {
    return req.params as TParams;
  }

  protected getQuery<TQuery = Record<string, unknown>>(req: Request): TQuery {
    return req.query as TQuery;
  }

  protected sendResponse<TData>(res: Response, payload: IAuthResponseCode<TData>): void {
    sendApiResponse(res, payload);
  }

  protected ok<TData>(
    res: Response,
    data: TData,
    message: string = AUTH_SUCCESS_MESSAGES.REQUEST_SUCCESS,
  ): void {
    this.sendResponse(res, {
      statusCode: HTTP_STATUS.OK,
      success: true,
      message,
      data,
    });
  }

  protected created<TData>(
    res: Response,
    data: TData,
    message: string = AUTH_SUCCESS_MESSAGES.RESOURCE_CREATED,
  ): void {
    this.sendResponse(res, {
      statusCode: HTTP_STATUS.CREATED,
      success: true,
      message,
      data,
    });
  }

  protected noContent(res: Response): void {
    res.status(HTTP_STATUS.NO_CONTENT).send();
  }

  protected fail(
    res: Response,
    statusCode: HttpStatusCode,
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ): void {
    const payload: IErrorResponsePayload = {
      statusCode,
      success: false,
      code,
      message,
      ...(details ? { details } : {}),
    };
    sendErrorResponse(res, payload);
  }
}
