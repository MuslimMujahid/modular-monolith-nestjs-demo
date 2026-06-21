/**
 * NestJS injection token used to resolve the {@link PaymentPort} contract.
 *
 * Consumer modules import this token from the client package and rely on the
 * aggregator application to bind it to the concrete {@link PaymentService}.
 * This is the Dependency Inversion principle applied inside a modular monolith.
 */
export const PAYMENT_PORT = Symbol('PAYMENT_PORT');
