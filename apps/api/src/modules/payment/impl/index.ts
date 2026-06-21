/**
 * Payment bounded context: NestJS implementation module.
 *
 * This package contains the concrete controllers, services, and repositories.
 * It should only be imported by the aggregator application. Other bounded
 * contexts must depend on `@modular/client` and its public
 * ports/tokens, never on this implementation package.
 */
export { PaymentModule } from './payment.module';
