import { CustomerResponseDto } from './customer.dto';

/**
 * Public port (contract) exposed by the Customer bounded context.
 *
 * In a modular monolith, the *client* package defines ports and the *impl*
 * package provides an adapter. Other bounded contexts should depend only on
 * this interface and on the {@link CUSTOMER_PORT} injection token, which keeps
 * the implementation hidden and prevents accidental coupling between contexts.
 */
export interface CustomerPort {
  /**
   * Retrieve a single customer by id.
   *
   * @param id - The unique identifier of the customer.
   * @returns The customer DTO, or `null` when no customer exists for the id.
   */
  getCustomer(id: string): Promise<CustomerResponseDto | null>;
}
