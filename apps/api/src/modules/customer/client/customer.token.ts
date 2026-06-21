/**
 * NestJS injection token used to resolve the {@link CustomerPort} contract.
 *
 * Consumer modules import this token from the client package and rely on the
 * aggregator application to bind it to the concrete {@link CustomerService}.
 * This is the Dependency Inversion principle applied inside a modular monolith.
 */
export const CUSTOMER_PORT = Symbol('CUSTOMER_PORT');
