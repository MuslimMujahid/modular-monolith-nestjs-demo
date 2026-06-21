import { Injectable } from '@nestjs/common';
import { Customer, PrismaService } from '@database';

/**
 * Shape accepted when creating a customer row.
 *
 * Kept as a local type so the repository does not need to re-export the
 * generated Prisma namespace from the client package.
 */
type CustomerCreateInput = {
  id: string;
  name: string;
  email: string;
  phone: string;
};

/**
 * Shape accepted when updating a customer row.
 */
type CustomerUpdateInput = {
  name?: string;
  email?: string;
  phone?: string;
};

/**
 * Repository responsible for customer persistence operations.
 *
 * This class belongs to the *impl* package because it directly depends on
 * {@link PrismaService}, an infrastructure concern. Keeping it here ensures
 * that the client package remains free of implementation details and that
 * other bounded contexts cannot accidentally bypass the public port.
 */
@Injectable()
export class CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persist a new customer.
   *
   * @param data - The data for the new customer row.
   * @returns The persisted customer entity.
   */
  create(data: CustomerCreateInput): Promise<Customer> {
    return this.prisma.customer.create({ data });
  }

  /**
   * Find a customer by primary key.
   *
   * @param id - The customer id.
   * @returns The customer entity, or `null` if not found.
   */
  findById(id: string): Promise<Customer | null> {
    return this.prisma.customer.findUnique({ where: { id } });
  }

  /**
   * List all customers.
   *
   * @returns An array of customer entities.
   */
  findAll(): Promise<Customer[]> {
    return this.prisma.customer.findMany();
  }

  /**
   * Update an existing customer.
   *
   * @param id - The id of the customer to update.
   * @param data - The fields to change.
   * @returns The updated customer entity.
   */
  update(id: string, data: CustomerUpdateInput): Promise<Customer> {
    return this.prisma.customer.update({ where: { id }, data });
  }

  /**
   * Delete a customer by primary key.
   *
   * @param id - The id of the customer to delete.
   * @returns The deleted customer entity.
   */
  delete(id: string): Promise<Customer> {
    return this.prisma.customer.delete({ where: { id } });
  }
}
