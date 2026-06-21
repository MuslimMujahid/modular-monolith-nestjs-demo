import { randomUUID } from 'crypto';

/**
 * Generates a string UUID. Mirrors the Java demo's usage of UUID.randomUUID().
 */
export function generateId(): string {
  return randomUUID();
}

/**
 * Helper to safely convert a Prisma Decimal (or any numeric input) into a
 * JavaScript number for JSON responses. Returns undefined for null/undefined.
 */
export function toNumber(value: unknown): number | undefined {
  if (value == null) return undefined;
  return Number(value);
}
