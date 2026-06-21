import { Module } from '@nestjs/common';
import { PrismaModule } from '@database';
import { CUSTOMER_PORT } from '@customer/client';
import { CustomerController } from './customer.controller';
import { CustomerRepository } from './customer.repository';
import { CustomerService } from './customer.service';

/**
 * NestJS module for the Customer bounded context implementation.
 *
 * This module imports infrastructure (PrismaModule) and wires the controller,
 * repository, and service together. Crucially, it binds the concrete
 * {@link CustomerService} to the {@link CUSTOMER_PORT} token and exports only
 * that token. As a result, other modules can depend on the customer contract
 * without importing the implementation package directly.
 */
@Module({
  imports: [PrismaModule],
  controllers: [CustomerController],
  providers: [
    CustomerService,
    CustomerRepository,
    {
      provide: CUSTOMER_PORT,
      useClass: CustomerService,
    },
  ],
  exports: [CUSTOMER_PORT],
})
export class CustomerModule {}
