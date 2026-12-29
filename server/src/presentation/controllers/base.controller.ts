import type { CookieOptions, NextFunction, Request, Response } from 'express';
import type { IAuthResponseCode } from '../../application/dtos/auth/response/auth-response-code.interface';
import { ApplicationError } from '../../application/errors/application.error';
import type { ITokenPayload } from '../../application/interfaces/services/token-service.interface';
import {
  AUTH_ACCESS_COOKIE_NAME,
  AUTH_REFRESH_COOKIE_NAME,
  buildAccessCookieOptions,
  buildClearAccessCookieOptions,
  buildClearRefreshCookieOptions,
  buildRefreshCookieOptions,
} from '../../shared/constants/cookies/auth-cookie.constants';
import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';
import { AUTH_SUCCESS_MESSAGES } from '../../shared/constants/messages/success/auth.success-messages';
import { sendApiResponse, sendErrorResponse, type IErrorResponsePayload } from '../responses/api-response';

export abstract class BaseController {
  protected abstract executeImpl(req: Request, res: Response): Promise<void> | void;

  public handle = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.executeImpl(req, res);
    } catch (error) {
      next(error);
    }
  };

  protected getBody<TBody>(req: Request): TBody { return req.body as TBody; }

  protected getParams<TParams = Record<string, string>>(req: Request): TParams { return req.params as TParams; }

  protected getQuery<TQuery = Record<string, unknown>>(req: Request): TQuery { return req.query as TQuery; }

  protected getValidatedQuery<TQuery>(req: Request, res: Response): TQuery {
    return (res.locals.validatedQuery ?? req.query) as TQuery;
  }

  protected getCookie(req: Request, name: string): string | undefined {
    const value = req.cookies?.[name];

    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
  }

  protected getAuthenticatedUser(res: Response): ITokenPayload {
    const authUser = res.locals.authUser as ITokenPayload | undefined;

    if (!authUser) ApplicationError.unauthorized(AUTH_ERROR_MESSAGES.UNAUTHORIZED, AUTH_ERROR_CODES.UNAUTHORIZED);

    return authUser;
  }

  protected setCookie(res: Response, name: string, value: string, options: CookieOptions): void { res.cookie(name, value, options); }

  protected clearCookie(res: Response, name: string, options: CookieOptions): void { res.clearCookie(name, options); }

  protected setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    this.setCookie(res, AUTH_ACCESS_COOKIE_NAME, accessToken, buildAccessCookieOptions());

    this.setCookie(res, AUTH_REFRESH_COOKIE_NAME, refreshToken, buildRefreshCookieOptions());
  }

  protected clearAuthCookies(res: Response): void {
    this.clearCookie(res, AUTH_ACCESS_COOKIE_NAME, buildClearAccessCookieOptions());

    this.clearCookie(res, AUTH_REFRESH_COOKIE_NAME, buildClearRefreshCookieOptions());
  }

  protected sendResponse<TData>(res: Response, payload: IAuthResponseCode<TData>): void { sendApiResponse(res, payload); }

  protected noContent(res: Response): void { res.status(HTTP_STATUS.NO_CONTENT).send(); }

  protected ok<TData>(res: Response, data: TData, message: string = AUTH_SUCCESS_MESSAGES.REQUEST_SUCCESS): void {
    this.sendResponse(res, { statusCode: HTTP_STATUS.OK, success: true, message, data });
  }

  protected created<TData>(res: Response, data: TData, message: string = AUTH_SUCCESS_MESSAGES.RESOURCE_CREATED): void {
    this.sendResponse(res, { statusCode: HTTP_STATUS.CREATED, success: true, message, data });
  }

  protected fail(res: Response, statusCode: HttpStatusCode, code: string, message: string, details?: Record<string, unknown>): void {
    const payload: IErrorResponsePayload = { statusCode, success: false, code, message, ...(details ? { details } : {}) };

    sendErrorResponse(res, payload);
  }
}
