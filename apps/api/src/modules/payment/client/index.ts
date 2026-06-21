/**
 * Payment bounded context: public contracts.
 *
 * This package contains only DTOs, ports and injection tokens. It must never
 * import implementation details from {@link @modular/impl}
 * or from any other bounded context. Depending on this package allows other
 * contexts to interact with payments while remaining decoupled from the
 * underlying NestJS module, database schema, and service logic.
 */
export * from './payment.dto';
export * from './payment.port';
export * from './payment.token';

/**
 * Remote REST adapter for the payment port. This is provided by the aggregator
 * application when the payment service runs as an external microservice.
 * It is intentionally exported from the client module so the api app can bind
 * the {@link PAYMENT_PORT} token to it without importing the old local impl.
 */
export * from './payment-client.rest';
