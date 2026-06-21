import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  CreateCustomerDto,
  CustomerResponseDto,
  UpdateCustomerDto,
} from '@customer/client';
import { CustomerService } from './customer.service';

/**
 * HTTP adapter for the customer bounded context.
 *
 * The controller lives in the *impl* package because it exposes the module's
 * REST surface. It delegates all business logic to {@link CustomerService},
 * keeping the transport layer thin and the public contract (DTOs) in the
 * client package reusable for both inbound and cross-context communication.
 */
@Controller('/api/v1/customers')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  /**
   * Create a new customer.
   *
   * @param dto - Validated creation payload.
   * @returns The created customer with HTTP 201 Created.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    return this.customerService.create(dto);
  }

  /**
   * List all customers.
   *
   * @returns A list of customer response DTOs.
   */
  @Get()
  findAll(): Promise<CustomerResponseDto[]> {
    return this.customerService.getAll();
  }

  /**
   * Retrieve a single customer by id.
   *
   * @param id - The customer id from the URL.
   * @returns The customer response DTO.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<CustomerResponseDto> {
    return this.customerService.get(id);
  }

  /**
   * Update an existing customer.
   *
   * @param id - The customer id from the URL.
   * @param dto - Validated update payload.
   * @returns The updated customer response DTO.
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    return this.customerService.update(id, dto);
  }

  /**
   * Delete a customer.
   *
   * @param id - The customer id from the URL.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.customerService.delete(id);
  }
}
