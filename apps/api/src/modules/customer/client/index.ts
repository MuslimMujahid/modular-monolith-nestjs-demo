/**
 * Customer bounded context: public contracts.
 *
 * This package contains only DTOs, ports and injection tokens. It must never
 * import implementation details from {@link @modular/impl}
 * or from any other bounded context. Depending on this package allows other
 * contexts to interact with customers while remaining decoupled from the
 * underlying NestJS module, database schema, and service logic.
 */
export * from './customer.dto';
export * from './customer.port';
export * from './customer.token';
