import { HttpException, HttpStatus } from '@nestjs/common';
import { randomUUID } from 'crypto';

export class DomainException extends HttpException {
  constructor(message: string, status: HttpStatus) {
    super(message, status);
  }
}

export class NotFoundException extends DomainException {
  constructor(message: string) {
    super(message, HttpStatus.NOT_FOUND);
  }
}

export function generateId(): string {
  return randomUUID();
}

export function toNumber(value: unknown): number | undefined {
  if (value == null) return undefined;
  return Number(value);
}
