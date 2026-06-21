import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { PrismaModule } from '@database';

// Implementation modules (the only place in the codebase that imports *-impl).
import { CustomerModule } from '@customer/impl';
import { ProductModule } from '@product/impl';
import { PaymentModule } from '@payment/impl';
import { NotificationModule } from '@notification/impl';
import { OrderModule } from '@order/impl';

/**
 * AppModule is the composition root of the modular monolith.
 *
 * In a modular monolith, the application layer is intentionally thin: it only
 * wires the bounded-context implementation modules together. The actual business
 * logic and cross-module communication live inside the modules, and callers
 * inside each module depend ONLY on the client packages of other contexts.
 */
@Module({
  imports: [
    // Configuration is shared across all modules.
    ConfigModule.forRoot({ isGlobal: true }),

    // EventEmitterModule enables internal event-driven communication between
    // bounded contexts (e.g. Order -> Notification) without hard coupling.
    EventEmitterModule.forRoot(),

    // Shared infrastructure.
    PrismaModule,

    // Bounded context implementation modules.
    // These export their public ports so other modules can inject them.
    CustomerModule,
    ProductModule,
    PaymentModule,
    NotificationModule,
    OrderModule,
  ],
})
export class AppModule {}
