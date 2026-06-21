/**
 * Injection token for the notification port.
 *
 * Using a {@link Symbol} as the token avoids naming collisions across bounded
 * contexts and makes it explicit that callers should depend on the abstraction,
 * not a concrete implementation class.
 */
export const NOTIFICATION_PORT = Symbol('NOTIFICATION_PORT');
