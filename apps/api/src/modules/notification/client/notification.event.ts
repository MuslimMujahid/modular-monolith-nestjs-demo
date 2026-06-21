/**
 * Domain event name for asynchronous notification delivery.
 *
 * This constant is defined in the client package so that both publishers and
 * listeners share a single, type-safe contract without leaking implementation
 * details. The notification implementation package listens to this event and
 * persists the notification, while publishers in other contexts simply emit it.
 */
export const NOTIFICATION_EVENT = 'notification.send';

/**
 * Payload carried by {@link NOTIFICATION_EVENT}.
 *
 * Keeping the payload minimal and serializable lets the event travel across
 * process boundaries in the future (e.g. to a message broker) without changing
 * the contract.
 */
export interface NotificationEventPayload {
  /**
   * Recipient target of the notification.
   */
  target: string;

  /**
   * Message body to deliver.
   */
  message: string;
}
