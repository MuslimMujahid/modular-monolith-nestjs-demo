import { Module } from '@nestjs/common';
import { PrismaModule } from '@database';
import { NOTIFICATION_PORT } from '@notification/client';
import { NotificationClientImpl } from './notification-client.impl';
import { NotificationRepository } from './notification.repository';
import { NotificationService } from './notification.service';

/**
 * Notification bounded context implementation module.
 *
 * This module wires together the repository, event listener and port
 * implementation. It imports the shared {@link PrismaModule} for persistence
 * and exports the {@link NOTIFICATION_PORT} token so that other bounded
 * contexts can inject the notification abstraction without ever importing the
 * implementation package directly.
 *
 * Only the aggregator application should import this module; domain code in
 * other contexts must depend on `@modular/client` only.
 */
@Module({
  imports: [PrismaModule],
  providers: [
    NotificationService,
    NotificationRepository,
    NotificationClientImpl,
    { provide: NOTIFICATION_PORT, useClass: NotificationClientImpl },
  ],
  exports: [NOTIFICATION_PORT],
})
export class NotificationModule {}
