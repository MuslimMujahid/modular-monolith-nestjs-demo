import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { HttpModule } from '@nestjs/axios';

import { PrismaModule } from '@database';

// Implementation modules (the only place in the codebase that imports *-impl).
import { CustomerModule } from '@customer/impl';
import { ProductModule } from '@product/impl';
import { NotificationModule } from '@notification/impl';
import { OrderModule } from '@order/impl';

// Payment now runs as an external microservice. The api app binds the shared
// PAYMENT_PORT token to an HTTP REST adapter instead of importing the local
// PaymentModule. The Order module itself is completely unchanged.
import { PAYMENT_PORT, PaymentClientRestImpl } from '@payment/client';

/**
 * AppModule is the composition root of the modular monolith.
 *
 * In a modular monolith, the application layer is intentionally thin: it only
 * wires the bounded-context implementation modules together. The actual business
 * logic and cross-module communication live inside the modules, and callers
 * inside each module depend ONLY on the client packages of other contexts.
 *
 * On this branch the Payment context has been extracted into a standalone
 * microservice. The only change in the aggregator is that the local
 * PaymentModule is replaced by an HTTP adapter bound to the {@link PAYMENT_PORT}
 * token. The Order module requires zero changes.
 */
@Module({
  imports: [
    // Configuration is shared across all modules.
    ConfigModule.forRoot({ isGlobal: true }),

    // EventEmitterModule enables internal event-driven communication between
    // bounded contexts (e.g. Order -> Notification) without hard coupling.
    EventEmitterModule.forRoot(),

    // HTTP client used by the remote Payment adapter.
    HttpModule,

    // Shared infrastructure.
    PrismaModule,

    // Bounded context implementation modules.
    // These export their public ports so other modules can inject them.
    CustomerModule,
    ProductModule,
    NotificationModule,
    OrderModule,
  ],
  providers: [
    {
      provide: PAYMENT_PORT,
      useClass: PaymentClientRestImpl,
    },
  ],
  exports: [PAYMENT_PORT],
})
export class AppModule {}
