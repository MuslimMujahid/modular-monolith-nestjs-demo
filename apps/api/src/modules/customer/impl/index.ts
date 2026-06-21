/**
 * Customer bounded context: NestJS implementation.
 *
 * This package contains the concrete module, service, repository, and
 * controller. It should only be imported by the aggregator application;
 * other bounded contexts must consume customers through the contracts in
 * {@link @modular/client}.
 */
export { CustomerModule } from './customer.module';
