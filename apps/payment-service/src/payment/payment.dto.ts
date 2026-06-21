import { IsDate, IsNotEmpty, IsNumber, IsString } from 'class-validator';

/**
 * Data transfer object used to request a new payment.
 */
export class CreatePaymentDto {
  @IsString()
  @IsNotEmpty()
  orderId!: string;

  @IsNumber()
  @IsNotEmpty()
  amount!: number;
}

/**
 * Data transfer object used to change the status of an existing payment.
 */
export class UpdatePaymentStatusDto {
  @IsString()
  @IsNotEmpty()
  status!: string;
}

/**
 * Data transfer object returned by the Payment service.
 */
export class PaymentResponseDto {
  @IsString()
  id!: string;

  @IsString()
  orderId!: string;

  @IsNumber()
  amount!: number;

  @IsString()
  status!: string;

  @IsDate()
  createdAt!: Date;

  @IsDate()
  updatedAt!: Date;
}
