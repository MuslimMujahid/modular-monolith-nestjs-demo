import { Injectable } from '@nestjs/common';
import {
  CreateCustomerDto,
  CustomerPort,
  CustomerResponseDto,
  UpdateCustomerDto,
} from '@customer/client';
import { Customer } from '@database';
import { generateId, NotFoundException } from '@shared';
import { CustomerRepository } from './customer.repository';

/**
 * Application service implementing the customer use cases.
 *
 * This class implements {@link CustomerPort} from the client package, making
 * it the concrete adapter for the customer bounded context. Other modules that
 * need to query customers should inject `CUSTOMER_PORT` and depend only on the
 * interface, not on this implementation.
 */
@Injectable()
export class CustomerService implements CustomerPort {
  constructor(private readonly repository: CustomerRepository) {}

  /**
   * Create a new customer.
   *
   * @param dto - The validated creation data.
   * @returns The newly created customer as a response DTO.
   */
  async create(dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    const customer = await this.repository.create({
      id: generateId(),
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
    });
    return this.toResponse(customer);
  }

  /**
   * Retrieve a single customer, throwing when it does not exist.
   *
   * @param id - The customer id.
   * @returns The customer as a response DTO.
   * @throws {@link NotFoundException} when the customer cannot be found.
   */
  async get(id: string): Promise<CustomerResponseDto> {
    const customer = await this.repository.findById(id);
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return this.toResponse(customer);
  }

  /**
   * List all customers.
   *
   * @returns An array of customer response DTOs.
   */
  async getAll(): Promise<CustomerResponseDto[]> {
    const customers = await this.repository.findAll();
    return customers.map((customer) => this.toResponse(customer));
  }

  /**
   * Update an existing customer.
   *
   * @param id - The id of the customer to update.
   * @param dto - The validated update data.
   * @returns The updated customer as a response DTO.
   * @throws {@link NotFoundException} when the customer cannot be found.
   */
  async update(
    id: string,
    dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    // Verify existence first so we can throw a domain-specific error instead of
    // leaking Prisma's P2025 record-not-found error.
    await this.get(id);

    const customer = await this.repository.update(id, {
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
    });
    return this.toResponse(customer);
  }

  /**
   * Delete a customer.
   *
   * @param id - The id of the customer to delete.
   * @throws {@link NotFoundException} when the customer cannot be found.
   */
  async delete(id: string): Promise<void> {
    // Verify existence first so we can throw a domain-specific error instead of
    // leaking Prisma's P2025 record-not-found error.
    await this.get(id);
    await this.repository.delete(id);
  }

  /**
   * Implementation of the {@link CustomerPort} contract.
   *
   * This method is the integration surface exposed to other bounded contexts.
   * It returns `null` for missing customers so callers can decide how to handle
   * the absence without being forced into an exception path.
   *
   * @param id - The customer id.
   * @returns The customer DTO, or `null` when not found.
   */
  async getCustomer(id: string): Promise<CustomerResponseDto | null> {
    const customer = await this.repository.findById(id);
    return customer ? this.toResponse(customer) : null;
  }

  /**
   * Map a Prisma customer entity to the public response DTO.
   *
   * @param customer - The entity returned by Prisma.
   * @returns A plain {@link CustomerResponseDto}.
   */
  private toResponse(customer: Customer): CustomerResponseDto {
    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
  }
}
