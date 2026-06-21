/**
 * @fileoverview
 * NestJS dependency-injection token for the Product bounded context port.
 *
 * Consumer modules should inject the Product port like this:
 *
 * ```ts
 * constructor(
 *   @Inject(PRODUCT_PORT)
 *   private readonly productPort: ProductPort,
 * ) {}
 * ```
 *
 * Using a Symbol as a token guarantees that the injection key is unique
 * across the monolith and prevents accidental collisions with string tokens
 * defined by other bounded contexts.
 */
export const PRODUCT_PORT = Symbol('PRODUCT_PORT');
