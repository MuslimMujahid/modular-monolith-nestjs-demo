import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * DomainException is the base class for all business-level errors in the
 * modular monolith. It extends NestJS HttpException so that the global
 * exception filter can translate it into an HTTP response automatically.
 */
export class DomainException extends HttpException {
  constructor(message: string, status: HttpStatus) {
    super(message, status);
  }
}

/**
 * Thrown when an entity referenced by id cannot be found.
 */
export class NotFoundException extends DomainException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

/**
 * Thrown when a request violates a business rule (e.g. insufficient stock).
 */
export class BadRequestException extends DomainException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST);
  }
}
