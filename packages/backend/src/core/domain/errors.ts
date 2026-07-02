export abstract class DomainError extends Error {
  public abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends DomainError {
  public readonly code = 'VALIDATION_ERROR';
}

export class EntityNotFoundError extends DomainError {
  public readonly code = 'ENTITY_NOT_FOUND';
}

export class ConflictError extends DomainError {
  public readonly code = 'CONFLICT_ERROR';
}

export class OptimizationFailedError extends DomainError {
  public readonly code = 'OPTIMIZATION_FAILED';
}

export class ExecutionFailedError extends DomainError {
  public readonly code = 'EXECUTION_FAILED';
}
