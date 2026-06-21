import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NOTIFICATION_EVENT,
  NotificationPort,
  SendNotificationDto,
} from '@notification/client';

/**
 * Default implementation of {@link NotificationPort}.
 *
 * This class demonstrates the event-driven variant of the modular monolith
 * pattern: the port implementation does not persist the notification itself.
 * Instead it publishes a domain event ({@link NOTIFICATION_EVENT}) that the
 * notification bounded context listens to and processes asynchronously.
 *
 * By keeping the event contract in the client package and the event handling in
 * the implementation package, callers remain completely decoupled from the
 * notification persistence mechanism.
 */
@Injectable()
export class NotificationClientImpl implements NotificationPort {
  private readonly logger = new Logger(NotificationClientImpl.name);

  constructor(private readonly eventEmitter: EventEmitter2) {}

  /**
   * Publishes a request to send a notification as a domain event.
   *
   * @param dto - The notification to send.
   */
  /**
   * Publishes a request to send a notification as a domain event.
   *
   * The method returns a resolved promise so callers can await it while the
   * actual persistence is performed asynchronously by the event listener.
   *
   * @param dto - The notification to send.
   */
  sendNotification(dto: SendNotificationDto): Promise<void> {
    this.logger.log(`Publishing notification event for target: ${dto.target}`);
    this.eventEmitter.emit(NOTIFICATION_EVENT, {
      target: dto.target,
      message: dto.message,
    });
    return Promise.resolve();
  }
}
