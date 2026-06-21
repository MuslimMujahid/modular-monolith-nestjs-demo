import { ProductClientResponseDto } from './product.response';

/**
 * @fileoverview
 * Primary port (driven / inbound contract) of the Product bounded context.
 *
 * In the modular monolith pattern, a "port" is an interface that defines
 * what operations the Product context offers to other bounded contexts.
 * Other modules depend only on `@modular/client` and use
 * this port together with the `PRODUCT_PORT` injection token. At runtime,
 * the NestJS DI container wires the port to the concrete
 * `ProductService` exported by `@modular/impl`.
 *
 * This inverted dependency keeps consumer modules decoupled from the
 * Product context's implementation, database schema, and HTTP controllers.
 */
export interface ProductPort {
  /**
   * Retrieve a lightweight product representation used by other bounded
   * contexts (for example, the Order context when calculating totals).
   *
   * @param id - The product identifier (UUID).
   * @returns The product DTO, or `null` if no product exists with the given id.
   */
  getProduct(id: string): Promise<ProductClientResponseDto | null>;

  /**
   * Reduce the available stock of a product, typically called when an order
   * is confirmed.
   *
   * @param id - The product identifier (UUID).
   * @param quantity - The amount to subtract from stock. Must be positive.
   * @throws {BadRequestException} If the product does not have enough stock.
   * @throws {NotFoundException} If the product does not exist.
   */
  reduceStock(id: string, quantity: number): Promise<void>;

  /**
   * Restore the available stock of a product, typically called when an order
   * is cancelled.
   *
   * @param id - The product identifier (UUID).
   * @param quantity - The amount to add back to stock. Must be positive.
   * @throws {NotFoundException} If the product does not exist.
   */
  restoreStock(id: string, quantity: number): Promise<void>;
}
