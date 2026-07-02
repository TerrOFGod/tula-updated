import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../exceptions/domain.exception';
import {
  ValidationError,
  EntityNotFoundError,
  ConflictError,
  OptimizationFailedError,
  ExecutionFailedError,
} from '../domain/errors';

@Catch(DomainException)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: DomainException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const error = exception.error;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;

    if (error instanceof ValidationError) {
      status = HttpStatus.BAD_REQUEST;
    } else if (error instanceof EntityNotFoundError) {
      status = HttpStatus.NOT_FOUND;
    } else if (error instanceof ConflictError) {
      status = HttpStatus.CONFLICT;
    } else if (error instanceof OptimizationFailedError || error instanceof ExecutionFailedError) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    response.status(status).json({
      message: error.message,
      code: error.code,
    });
  }
}
