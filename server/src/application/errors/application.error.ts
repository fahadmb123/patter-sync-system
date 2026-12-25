import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';
import { AUTH_ERROR_MESSAGES } from '../../shared/constants/messages/error/auth.error-messages';

export interface ApplicationErrorOptions {
  message: string;
  statusCode?: HttpStatusCode;
  code?: string;
  details?: Record<string, unknown>;
}

export class ApplicationError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly code: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: HttpStatusCode = HTTP_STATUS.BAD_REQUEST,
    code: string = AUTH_ERROR_CODES.APPLICATION_ERROR,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  public static raise(options: ApplicationErrorOptions): never {
    throw new ApplicationError(
      options.message,
      options.statusCode ?? HTTP_STATUS.BAD_REQUEST,
      options.code ?? AUTH_ERROR_CODES.APPLICATION_ERROR,
      options.details,
    );
  }

  public static badRequest(
    message: string,
    code: string = AUTH_ERROR_CODES.INVALID_INPUT,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.BAD_REQUEST,
      code,
      details,
    });
  }

  public static unauthorized(
    message: string,
    code: string = AUTH_ERROR_CODES.INVALID_CREDENTIALS,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code,
      details,
    });
  }

  public static forbidden(
    message: string,
    code: string = AUTH_ERROR_CODES.FORBIDDEN,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.FORBIDDEN,
      code,
      details,
    });
  }

  public static notFound(
    message: string,
    code: string = AUTH_ERROR_CODES.USER_NOT_FOUND,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.NOT_FOUND,
      code,
      details,
    });
  }

  public static conflict(
    message: string,
    code: string = AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.CONFLICT,
      code,
      details,
    });
  }

  public static notImplemented(
    message: string = AUTH_ERROR_MESSAGES.FEATURE_NOT_IMPLEMENTED,
    code: string = AUTH_ERROR_CODES.NOT_IMPLEMENTED,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.NOT_IMPLEMENTED,
      code,
      details,
    });
  }

  public static internal(
    message: string = AUTH_ERROR_MESSAGES.DATABASE_UNAVAILABLE,
    code: string = AUTH_ERROR_CODES.DATABASE_ERROR,
    details?: Record<string, unknown>,
  ): never {
    return ApplicationError.raise({
      message,
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      code,
      details,
    });
  }
}
