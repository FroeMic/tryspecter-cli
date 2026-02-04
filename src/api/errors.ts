export class SpecterApiError extends Error {
  public override readonly name: string = 'SpecterApiError';

  constructor(
    public readonly statusCode: number,
    public readonly errorCode: string,
    message: string
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class RateLimitError extends SpecterApiError {
  public override readonly name: string = 'RateLimitError';

  constructor(
    message: string,
    public readonly retryAfter: number
  ) {
    super(429, 'RATE_LIMITED', message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class CreditLimitError extends SpecterApiError {
  public override readonly name: string = 'CreditLimitError';

  constructor(
    message: string,
    public readonly resetTime: number
  ) {
    super(429, 'OUT_OF_CREDITS', message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends SpecterApiError {
  public override readonly name: string = 'NotFoundError';

  constructor(message: string) {
    super(404, 'NOT_FOUND', message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class AuthenticationError extends SpecterApiError {
  public override readonly name: string = 'AuthenticationError';

  constructor(message: string, errorCode: string = 'AUTH_ERROR') {
    super(401, errorCode, message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ForbiddenError extends SpecterApiError {
  public override readonly name: string = 'ForbiddenError';

  constructor(message: string, errorCode: string = 'NOT_PERMITTED') {
    super(403, errorCode, message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends SpecterApiError {
  public override readonly name: string = 'ValidationError';

  constructor(message: string) {
    super(422, 'VALIDATION_ERROR', message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

interface ErrorResponse {
  errorCode?: string;
  message?: string;
}

interface ParseErrorOptions {
  retryAfter?: number;
  creditReset?: number;
}

function isErrorResponse(data: unknown): data is ErrorResponse {
  return typeof data === 'object' && data !== null;
}

export function parseApiError(
  statusCode: number,
  data: unknown,
  options: ParseErrorOptions = {}
): SpecterApiError {
  let errorCode = 'UNKNOWN_ERROR';
  let message = 'Unknown error occurred';

  if (isErrorResponse(data)) {
    errorCode = data.errorCode ?? errorCode;
    message = data.message ?? message;
  }

  switch (statusCode) {
    case 401:
      return new AuthenticationError(message, errorCode);

    case 403: {
      const error = new AuthenticationError(message, errorCode);
      // Override statusCode for 403
      Object.defineProperty(error, 'statusCode', { value: 403 });
      return error;
    }

    case 404:
      return new NotFoundError(message);

    case 422:
      return new ValidationError(message);

    case 429:
      if (errorCode === 'OUT_OF_CREDITS') {
        return new CreditLimitError(message, options.creditReset ?? 0);
      }
      return new RateLimitError(message, options.retryAfter ?? 60);

    default:
      return new SpecterApiError(statusCode, errorCode, message);
  }
}
