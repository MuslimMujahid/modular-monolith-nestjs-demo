import { IsDate, IsNotEmpty, IsNumber, IsString } from 'class-validator';

/**
 * Data transfer object used to request a new payment.
 *
 * In the modular monolith pattern, this DTO lives in the *client* package so
 * that other bounded contexts (such as Order) can create payments without
 * depending on the Payment implementation, database schema, or NestJS module.
 */
export class CreatePaymentDto {
  /**
   * Identifier of the order that the payment belongs to.
   */
  @IsString()
  @IsNotEmpty()
  orderId!: string;

  /**
   * Monetary amount to be paid.
   */
  @IsNumber()
  @IsNotEmpty()
  amount!: number;
}

/**
 * Data transfer object used to change the status of an existing payment.
 *
 * Because this contract is published in the client package, callers can build
 * status updates without leaking Payment implementation details into their own
 * modules.
 */
export class UpdatePaymentStatusDto {
  /**
   * New status value (for example `PAID` or `CANCELED`).
   */
  @IsString()
  @IsNotEmpty()
  status!: string;
}

/**
 * Data transfer object returned by the Payment bounded context.
 *
 * This shape is part of the public contract: any context that consumes
 * {@link PaymentPort} receives instances compatible with this DTO.
 */
export class PaymentResponseDto {
  /**
   * Unique identifier generated when the payment is created.
   */
  @IsString()
  id!: string;

  /**
   * Identifier of the order that the payment belongs to.
   */
  @IsString()
  orderId!: string;

  /**
   * Monetary amount paid.
   */
  @IsNumber()
  amount!: number;

  /**
   * Current status of the payment (for example `PAID` or `CANCELED`).
   */
  @IsString()
  status!: string;

  /**
   * Timestamp recorded when the payment row was created.
   */
  @IsDate()
  createdAt!: Date;

  /**
   * Timestamp recorded when the payment row was last updated.
   */
  @IsDate()
  updatedAt!: Date;
}
