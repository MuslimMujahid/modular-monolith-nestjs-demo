import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { NotificationEventPayload } from '@notification/client';
import { NOTIFICATION_EVENT } from '@notification/client';
import { NotificationRepository } from './notification.repository';

/**
 * Domain event listener for the notification bounded context.
 *
 * The listener subscribes to {@link NOTIFICATION_EVENT} defined in the client
 * package and materializes the event into persisted state. Configuring the
 * handler as `async: true` keeps the publisher's execution path from blocking
 * on database I/O, which is the typical pattern for fire-and-forget
 * notifications in a modular monolith.
 */
@Injectable()
export class NotificationService {
  constructor(private readonly repository: NotificationRepository) {}

  /**
   * Handles the notification domain event by persisting the payload.
   *
   * @param payload - The notification data emitted by the publisher.
   */
  @OnEvent(NOTIFICATION_EVENT, { async: true })
  async handleNotificationSend(
    payload: NotificationEventPayload,
  ): Promise<void> {
    await this.repository.create(payload);
  }
}
