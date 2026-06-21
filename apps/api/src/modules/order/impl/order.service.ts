import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  CreateOrderDto,
  OrderItemResponseDto,
  OrderResponseDto,
} from '@order/client';
import type { CustomerPort } from '@customer/client';
import { CUSTOMER_PORT } from '@customer/client';
import type { ProductPort } from '@product/client';
import { PRODUCT_PORT } from '@product/client';
import type { PaymentPort } from '@payment/client';
import { PAYMENT_PORT } from '@payment/client';
import type { NotificationPort } from '@notification/client';
import { NOTIFICATION_PORT } from '@notification/client';

import { BadRequestException, NotFoundException, toNumber } from '@shared';
import { OrderRepository, OrderWithItems } from './order.repository';

/**
 * Application service implementing the order use cases.
 *
 * This service is the orchestrator of the modular monolith: it coordinates
 * work across the Customer, Product, Payment, and Notification bounded contexts
 * by injecting only their published ports ({@link CustomerPort},
 * {@link ProductPort}, {@link PaymentPort}, {@link NotificationPort}).
 *
 * **Architecture rule:** This module must never import an `*-impl` package.
 * Depending only on client packages guarantees that the Order context stays
 * decoupled from the internal database schemas, service implementations, and
 * module structures of the other contexts. At runtime the aggregator
 * application binds each port token to its concrete adapter.
 */
@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    private readonly orderRepository: OrderRepository,
    @Inject(CUSTOMER_PORT)
    private readonly customerClient: CustomerPort,
    @Inject(PRODUCT_PORT)
    private readonly productClient: ProductPort,
    @Inject(PAYMENT_PORT)
    private readonly paymentClient: PaymentPort,
    @Inject(NOTIFICATION_PORT)
    private readonly notificationClient: NotificationPort,
  ) {}

  /**
   * Create a new order, reserving stock, creating a payment, and notifying the
   * customer.
   *
   * The method follows a saga-like pattern: stock is reserved before the order
   * is persisted so that the database always reflects an achievable state.
   * Payment and notification failures are logged but do not roll back the
   * order, which remains `PENDING` until it can be reconciled.
   *
   * @param dto - Validated order creation payload.
   * @returns The created order as a response DTO.
   * @throws {@link NotFoundException} when the customer or a product is missing.
   * @throws {@link BadRequestException} when stock is insufficient.
   */
  async createOrder(dto: CreateOrderDto): Promise<OrderResponseDto> {
    const customer = await this.customerClient.getCustomer(dto.customerId);
    if (!customer) {
      throw new NotFoundException(`Customer not found: ${dto.customerId}`);
    }

    let totalAmount = 0;
    const items: Array<{ productId: string; price: number; quantity: number }> =
      [];

    for (const itemRequest of dto.items) {
      const product = await this.productClient.getProduct(
        itemRequest.productId,
      );
      if (!product) {
        throw new NotFoundException(
          `Product not found: ${itemRequest.productId}`,
        );
      }

      if (product.stock < itemRequest.quantity) {
        throw new BadRequestException(
          `Insufficient stock for product: ${product.name}`,
        );
      }

      await this.productClient.reduceStock(product.id, itemRequest.quantity);

      items.push({
        productId: product.id,
        price: product.price,
        quantity: itemRequest.quantity,
      });

      totalAmount += product.price * itemRequest.quantity;
    }

    let order = await this.orderRepository.create({
      customerId: customer.id,
      totalAmount,
      status: 'PENDING',
      items,
    });

    try {
      const payment = await this.paymentClient.createPayment({
        orderId: order.id,
        amount: totalAmount,
      });
      order = await this.orderRepository.update({
        ...order,
        paymentId: payment.id,
        status: payment.status,
      });
    } catch (e) {
      this.logger.error(
        `Failed to create payment for order ${order.id}: ${(e as Error).message}`,
      );
      // keep PENDING
    }

    try {
      const message = `Order ${order.id} has been created for ${customer.name} with total ${toNumber(order.totalAmount) ?? 0}`;
      await this.notificationClient.sendNotification({
        target: customer.email,
        message,
      });
    } catch (e) {
      this.logger.error(
        `Failed to send notification for order ${order.id}: ${(e as Error).message}`,
      );
    }

    return this.toResponse(order, customer.name);
  }

  /**
   * Retrieve a single order by id.
   *
   * @param id - The order id.
   * @returns The order as a response DTO.
   * @throws {@link NotFoundException} when the order cannot be found.
   */
  async getOrderById(id: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const customer = await this.customerClient.getCustomer(order.customerId);
    return this.toResponse(order, customer?.name ?? 'Unknown');
  }

  /**
   * Cancel an existing order.
   *
   * Cancellation restores product stock and cancels any associated payment.
   * Failures while restoring stock or cancelling the payment are logged and
   * swallowed so the order can still be marked `CANCELED`.
   *
   * @param id - The order id.
   * @returns The canceled order as a response DTO.
   * @throws {@link NotFoundException} when the order cannot be found.
   * @throws {@link BadRequestException} when the order is already canceled.
   */
  async cancelOrder(id: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.status === 'CANCELED') {
      throw new BadRequestException('Order is already canceled');
    }

    order.status = 'CANCELED';

    for (const item of order.items) {
      try {
        await this.productClient.restoreStock(item.productId, item.quantity);
      } catch (e) {
        this.logger.error(
          `Failed to restore stock for product ${item.productId}: ${(e as Error).message}`,
        );
      }
    }

    if (order.paymentId) {
      try {
        await this.paymentClient.cancelPayment(order.paymentId);
      } catch (e) {
        this.logger.error(
          `Failed to cancel payment ${order.paymentId}: ${(e as Error).message}`,
        );
      }
    }

    const updatedOrder = await this.orderRepository.update(order);
    const customer = await this.customerClient.getCustomer(
      updatedOrder.customerId,
    );

    return this.toResponse(updatedOrder, customer?.name ?? 'Unknown');
  }

  /**
   * Map a Prisma order entity to the public response DTO.
   *
   * @param order - The entity returned by Prisma.
   * @param customerName - Resolved customer name for presentation.
   * @returns A plain {@link OrderResponseDto}.
   */
  private toResponse(
    order: OrderWithItems,
    customerName: string,
  ): OrderResponseDto {
    return {
      id: order.id,
      customerId: order.customerId,
      customerName,
      totalAmount: toNumber(order.totalAmount) ?? 0,
      paymentId: order.paymentId ?? null,
      status: order.status,
      items: order.items.map(
        (item): OrderItemResponseDto => ({
          id: item.id,
          productId: item.productId,
          price: toNumber(item.price) ?? 0,
          quantity: item.quantity,
        }),
      ),
      createdAt: order.createdAt,
    };
  }
}
