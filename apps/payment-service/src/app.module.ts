import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database';
import { PaymentModule } from './payment';

/**
 * Root module of the standalone Payment microservice.
 *
 * This service was extracted from the modular monolith without changing the
 * order caller. It owns the payments table in its own database and exposes the
 * same REST contract the monolith's PaymentController previously exposed.
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PaymentModule,
  ],
})
export class AppModule {}
