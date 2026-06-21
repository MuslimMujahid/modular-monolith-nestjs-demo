import { SendNotificationDto } from './notification.dto';

/**
 * Outbound port exposed by the notification bounded context.
 *
 * In a modular monolith, each context publishes a small client package that
 * contains only contracts (interfaces, DTOs, tokens and events). Other contexts
 * depend on this port abstraction rather than on the implementation package,
 * preventing compile-time coupling between bounded contexts.
 *
 * The port is registered in the implementation module under
 * {@link NOTIFICATION_PORT} so it can be injected by consumers.
 */
export interface NotificationPort {
  /**
   * Requests that a notification be sent.
   *
   * The caller does not know whether the notification is sent synchronously or
   * asynchronously; the implementation is free to emit a domain event, queue a
   * job, or handle the request directly.
   *
   * @param dto - The notification to send.
   */
  sendNotification(dto: SendNotificationDto): Promise<void>;
}
