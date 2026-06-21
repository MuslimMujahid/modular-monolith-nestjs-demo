/**
 * @fileoverview
 * Public API surface of the Product bounded context implementation.
 *
 * This package (`@modular/impl`) contains the concrete
 * NestJS module, controllers, services, and repositories. It should only be
 * imported by the aggregator application (the deployable app) and by tests.
 *
 * Other bounded contexts must not import this package directly. They should
 * depend on `@modular/client` and inject the
 * `ProductPort` interface using the `PRODUCT_PORT` token. The NestJS DI
 * container resolves that token to the `ProductService` exported by this
 * module.
 */
export { ProductModule } from './product.module';
