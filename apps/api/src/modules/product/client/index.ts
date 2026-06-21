/**
 * @fileoverview
 * Public API surface of the Product bounded context.
 *
 * This package (`@modular/client`) contains only contracts:
 * DTOs, the {@link ProductPort} interface, the shared response DTO, and the
 * dependency-injection token. It must never import implementation details
 * from `product-impl` or any other bounded context.
 *
 * Other modules that need to interact with the Product context should depend
 * solely on this package and program against the {@link ProductPort}
 * interface, while the aggregator application wires the concrete
 * implementation from `@modular/impl`.
 */
export * from './product.dto';
export * from './product.port';
export * from './product.response';
export * from './product.token';
