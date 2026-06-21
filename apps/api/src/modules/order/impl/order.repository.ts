import { Injectable } from '@nestjs/common';
import { Order, OrderItem, PrismaService } from '@database';
import { generateId } from '@shared';

/**
 * Order entity as returned by Prisma when line items are eagerly loaded.
 *
 * The generated `Order` type only contains scalar fields; this local alias
 * makes the relation explicit so callers can access `order.items` safely.
 */
export type OrderWithItems = Order & { items: OrderItem[] };

/**
 * Repository responsible for order persistence operations.
 *
 * This class belongs to the *impl* package because it directly depends on
 * {@link PrismaService}, an infrastructure concern. Keeping it here ensures
 * that the client package remains free of implementation details.
 */
@Injectable()
export class OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persist a new order together with its line items.
   *
   * @param data - The order data excluding the primary key.
   * @returns The persisted order entity including its items.
   */
  async create(data: {
    customerId: string;
    totalAmount: number;
    status: string;
    items: Array<{ productId: string; price: number; quantity: number }>;
  }): Promise<OrderWithItems> {
    return this.prisma.order.create({
      data: {
        id: generateId(),
        customerId: data.customerId,
        totalAmount: data.totalAmount,
        status: data.status,
        items: {
          create: data.items,
        },
      },
      include: {
        items: true,
      },
    });
  }

  /**
   * Find an order by primary key including its line items.
   *
   * @param id - The order id.
   * @returns The order entity, or `null` if not found.
   */
  findById(id: string): Promise<OrderWithItems | null> {
    return this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
  }

  /**
   * Update the scalar fields of an existing order.
   *
   * Only `status`, `paymentId`, and `totalAmount` are writable through this
   * method. Line items are immutable once the order has been created.
   *
   * @param order - The order entity to update.
   * @returns The updated order entity including its items.
   */
  update(order: OrderWithItems): Promise<OrderWithItems> {
    return this.prisma.order.update({
      where: { id: order.id },
      data: {
        status: order.status,
        paymentId: order.paymentId,
        totalAmount: order.totalAmount,
      },
      include: { items: true },
    });
  }
}
