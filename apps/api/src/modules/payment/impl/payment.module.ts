import { Module } from '@nestjs/common';
import { PrismaModule } from '@database';
import { PAYMENT_PORT } from '@payment/client';
import { PaymentController } from './payment.controller';
import { PaymentRepository } from './payment.repository';
import { PaymentService } from './payment.service';

/**
 * NestJS module for the Payment bounded context implementation.
 *
 * This module wires the controller, repository, and service together. It also
 * binds the {@link PAYMENT_PORT} token to {@link PaymentService} so that other
 * bounded contexts can inject the port from `@modular/client`
 * without taking a direct dependency on this implementation package.
 *
 * In a modular monolith, only the aggregator application imports this module;
 * other contexts import the client package and rely on the port/token contract.
 */
@Module({
  imports: [PrismaModule],
  controllers: [PaymentController],
  providers: [
    PaymentService,
    PaymentRepository,
    { provide: PAYMENT_PORT, useClass: PaymentService },
  ],
  exports: [PAYMENT_PORT],
})
export class PaymentModule {}
