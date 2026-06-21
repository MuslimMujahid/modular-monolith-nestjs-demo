/**
 * Order bounded context: public contracts.
 *
 * This package contains only the data transfer objects that describe how
 * callers create and read orders. In this demo the order context is the
 * orchestrator: it consumes ports published by other bounded contexts but does
 * not itself expose a port, so the client package is limited to DTOs. Keeping
 * the DTOs in a separate package preserves the modular monolith rule that
 * contracts live in client packages and implementations live in `-impl`
 * packages.
 */
export * from './order.dto';
