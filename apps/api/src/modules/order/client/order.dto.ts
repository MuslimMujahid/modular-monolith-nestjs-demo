import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * Data transfer object representing a single line item inside an order request.
 *
 * Living in the client package keeps the contract visible to HTTP controllers
 * and to other bounded contexts without exposing any persistence details.
 */
export class CreateOrderItemDto {
  /**
   * Identifier of the product being ordered.
   */
  @IsString()
  @IsNotEmpty()
  productId!: string;

  /**
   * Number of units to order. Must be at least one.
   */
  @IsNumber()
  @Min(1)
  quantity!: number;
}

/**
 * Data transfer object used to create a new order.
 *
 * The order context validates this payload on entry and then orchestrates
 * the Product, Customer, Payment, and Notification contexts through their
 * published ports.
 */
export class CreateOrderDto {
  /**
   * Identifier of the customer placing the order.
   */
  @IsString()
  @IsNotEmpty()
  customerId!: string;

  /**
   * Line items that make up the order. At least one item is required.
   */
  @IsArray()
  @Min(1)
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];
}

/**
 * Line item included in an order response.
 */
export class OrderItemResponseDto {
  /**
   * Unique identifier of the order item row.
   */
  id!: string;

  /**
   * Identifier of the ordered product.
   */
  productId!: string;

  /**
   * Unit price captured at the time the order was created.
   */
  price!: number;

  /**
   * Number of units ordered.
   */
  quantity!: number;
}

/**
 * Data transfer object returned by the Order bounded context.
 *
 * This shape is the public contract for order reads and writes.
 */
export class OrderResponseDto {
  /**
   * Unique identifier of the order.
   */
  id!: string;

  /**
   * Identifier of the customer who placed the order.
   */
  customerId!: string;

  /**
   * Human-readable name of the customer, resolved at read time.
   */
  customerName!: string;

  /**
   * Total monetary amount for the whole order.
   */
  totalAmount!: number;

  /**
   * Identifier of the payment associated with the order, when one exists.
   */
  paymentId!: string | null;

  /**
   * Current status of the order (for example `PENDING` or `CANCELED`).
   */
  status!: string;

  /**
   * Line items belonging to the order.
   */
  items!: OrderItemResponseDto[];

  /**
   * Timestamp recorded when the order row was created.
   */
  createdAt!: Date;
}
