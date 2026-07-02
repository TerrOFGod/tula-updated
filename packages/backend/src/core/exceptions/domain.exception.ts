import { DomainError } from '../domain/errors';

export class DomainException extends Error {
  constructor(public readonly error: DomainError) {
    super(error.message);
    this.name = 'DomainException';
    Error.captureStackTrace(this, this.constructor);
  }
}
