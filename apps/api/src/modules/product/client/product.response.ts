/**
 * @fileoverview
 * Lightweight response contract exposed by the Product context to other
 * bounded contexts through the {@link ProductPort}.
 *
 * This DTO intentionally contains only the fields needed by collaborators
 * (currently the Order context), avoiding leakage of internal details such
 * as brand/category relationships or audit timestamps.
 */
export class ProductClientResponseDto {
  /** Product identifier (UUID). */
  id!: string;

  /** Human-readable product name. */
  name!: string;

  /** Unit price as a JavaScript number. */
  price!: number;

  /** Available stock quantity. */
  stock!: number;
}
