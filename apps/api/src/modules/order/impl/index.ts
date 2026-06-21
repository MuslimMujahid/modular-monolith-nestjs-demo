/**
 * Order bounded context: NestJS implementation.
 *
 * This package contains the concrete module, service, repository, and
 * controller for the Order context. It should only be imported by the
 * aggregator application; other bounded contexts must not depend on it.
 *
 * The Order context is the orchestrator of the monolith. It coordinates work
 * across other bounded contexts by injecting the ports published in their
 * client packages. Importing any `*-impl` package from here would violate the
 * modular monolith boundary and couple the Order context to foreign
 * implementation details.
 */
export { OrderModule } from './order.module';
