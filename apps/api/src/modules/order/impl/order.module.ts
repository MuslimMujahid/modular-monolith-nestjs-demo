import { Module } from '@nestjs/common';
import { PrismaModule } from '@database';
import { OrderController } from './order.controller';
import { OrderRepository } from './order.repository';
import { OrderService } from './order.service';

/**
 * NestJS module for the Order bounded context implementation.
 *
 * This module orchestrates the Customer, Product, Payment, and Notification
 * bounded contexts. It depends **only** on the client packages of those
 * contexts:
 *
 * - {@link @modular/client} provides `CUSTOMER_PORT`.
 * - {@link @modular/client} provides `PRODUCT_PORT`.
 * - {@link @modular/client} provides `PAYMENT_PORT`.
 * - {@link @modular/client} provides `NOTIFICATION_PORT`.
 *
 * The actual adapters behind these ports are supplied by the aggregator
 * application at runtime. This is the core modular monolith rule in action:
 * bounded contexts communicate through published contracts, never through
 * direct imports of each other's implementation packages. Violating this rule
 * would create compile-time coupling and break the isolation between contexts.
 */
@Module({
  imports: [PrismaModule],
  controllers: [OrderController],
  providers: [OrderService, OrderRepository],
})
export class OrderModule {}
