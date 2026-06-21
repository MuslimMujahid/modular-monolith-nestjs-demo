import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * Data transfer object used to create a new customer.
 *
 * In the modular monolith pattern, this DTO lives in the *client* package so
 * that other bounded contexts can reason about the shape of a customer without
 * taking a dependency on the implementation.
 */
export class CreateCustomerDto {
  /**
   * The customer's full name.
   */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /**
   * The customer's email address, used as a unique contact point.
   */
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  /**
   * The customer's phone number.
   */
  @IsString()
  @IsNotEmpty()
  phone!: string;
}

/**
 * Data transfer object used to update an existing customer.
 *
 * All fields are optional because a client may send a partial update.
 */
export class UpdateCustomerDto {
  /**
   * The customer's full name.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  /**
   * The customer's email address.
   */
  @IsOptional()
  @IsString()
  @IsEmail()
  @IsNotEmpty()
  email?: string;

  /**
   * The customer's phone number.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  phone?: string;
}

/**
 * Data transfer object returned by the customer bounded context.
 *
 * This shape is part of the public contract: any context that consumes
 * {@link CustomerPort} receives instances compatible with this DTO.
 */
export class CustomerResponseDto {
  /**
   * Unique identifier generated when the customer is created.
   */
  id!: string;

  /**
   * The customer's full name.
   */
  name!: string;

  /**
   * The customer's email address.
   */
  email!: string;

  /**
   * The customer's phone number.
   */
  phone!: string;

  /**
   * Timestamp recorded when the customer row was created.
   */
  createdAt!: Date;

  /**
   * Timestamp recorded when the customer row was last updated.
   */
  updatedAt!: Date;
}
