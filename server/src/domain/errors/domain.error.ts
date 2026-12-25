import { AUTH_ERROR_CODES } from '../../shared/constants/error-codes/auth.error-codes';
import { HTTP_STATUS, type HttpStatusCode } from '../../shared/constants/http-status';

export class DomainError extends Error {
  public readonly statusCode: HttpStatusCode;
  public readonly code: string;

  constructor(
    message: string,
    statusCode: HttpStatusCode = HTTP_STATUS.BAD_REQUEST,
    code = 'DOMAIN_ERROR',
  ) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, code: string = AUTH_ERROR_CODES.INVALID_INPUT) {
    super(message, HTTP_STATUS.BAD_REQUEST, code);
  }
}

export class ConflictError extends DomainError {
  constructor(message: string, code: string = AUTH_ERROR_CODES.EMAIL_ALREADY_EXISTS) {
    super(message, HTTP_STATUS.CONFLICT, code);
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message: string, code: string = AUTH_ERROR_CODES.INVALID_CREDENTIALS) {
    super(message, HTTP_STATUS.UNAUTHORIZED, code);
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string, code: string = AUTH_ERROR_CODES.USER_NOT_FOUND) {
    super(message, HTTP_STATUS.NOT_FOUND, code);
  }
}
