import { Injectable } from '@nestjs/common';
import { Payment, PrismaService } from '@database';

/**
 * Input shape accepted by {@link PaymentRepository.create}.
 *
 * This type is deliberately defined inside the implementation package rather
 * than leaking Prisma's generated input types through the client contract.
 */
export type PaymentCreateData = {
  id: string;
  orderId: string;
  amount: number;
  status: string;
};

/**
 * Repository responsible for payment persistence operations.
 *
 * This class belongs to the *impl* package because it directly depends on
 * {@link PrismaService}, an infrastructure concern. Keeping it here ensures
 * that the client package remains free of implementation details and that
 * other bounded contexts cannot accidentally bypass the public port.
 */
@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persist a new payment.
   *
   * @param data - Payment creation data.
   * @returns The persisted payment entity.
   */
  create(data: PaymentCreateData): Promise<Payment> {
    return this.prisma.payment.create({ data });
  }

  /**
   * Find a payment by primary key.
   *
   * @param id - The payment id.
   * @returns The payment entity, or `null` if not found.
   */
  findById(id: string): Promise<Payment | null> {
    return this.prisma.payment.findUnique({ where: { id } });
  }

  /**
   * Update the status of an existing payment.
   *
   * @param id - The id of the payment to update.
   * @param status - The new status value.
   * @returns The updated payment entity.
   */
  updateStatus(id: string, status: string): Promise<Payment> {
    return this.prisma.payment.update({
      where: { id },
      data: { status },
    });
  }

  /**
   * Delete a payment by primary key.
   *
   * @param id - The id of the payment to delete.
   * @returns The deleted payment entity.
   */
  delete(id: string): Promise<Payment> {
    return this.prisma.payment.delete({ where: { id } });
  }
}
