import { Injectable, Logger } from '@nestjs/common';
import { Payment } from '@database';
import {
  CreatePaymentDto,
  PaymentPort,
  PaymentResponseDto,
  UpdatePaymentStatusDto,
} from '@payment/client';
import { generateId, NotFoundException, toNumber } from '@shared';
import { PaymentRepository } from './payment.repository';

/**
 * Payment bounded context service.
 *
 * This class implements {@link PaymentPort}, the contract published by the
 * client package. Because the contract lives in `@modular/client`,
 * other bounded contexts can depend only on the port and token while the
 * concrete service remains an implementation detail of this package.
 */
@Injectable()
export class PaymentService implements PaymentPort {
  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly paymentRepository: PaymentRepository) {}

  /**
   * Create a new payment for an order.
   *
   * The payment is created with status `PAID`, mirroring the Java demo's
   * behavior where a payment is recorded at the moment it is requested.
   *
   * @param dto - Payment creation request.
   * @returns The persisted payment DTO.
   */
  async createPayment(dto: CreatePaymentDto): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepository.create({
      id: generateId(),
      orderId: dto.orderId,
      amount: dto.amount,
      status: 'PAID',
    });

    return this.toResponse(payment);
  }

  /**
   * Retrieve a single payment by id.
   *
   * @param id - The unique identifier of the payment.
   * @returns The payment DTO.
   * @throws {@link NotFoundException} when the payment does not exist.
   */
  async getPayment(id: string): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepository.findById(id);

    if (!payment) {
      throw new NotFoundException(`Payment with id ${id} not found`);
    }

    return this.toResponse(payment);
  }

  /**
   * Update the status of an existing payment.
   *
   * @param id - The id of the payment to update.
   * @param dto - Status update request.
   * @returns The updated payment DTO.
   * @throws {@link NotFoundException} when the payment does not exist.
   */
  async updatePaymentStatus(
    id: string,
    dto: UpdatePaymentStatusDto,
  ): Promise<PaymentResponseDto> {
    await this.getPayment(id);

    const updated = await this.paymentRepository.updateStatus(id, dto.status);

    return this.toResponse(updated);
  }

  /**
   * Cancel a payment by setting its status to `CANCELED`.
   *
   * This operation is best-effort: missing payments and update failures are
   * logged and swallowed so that order cancellation can proceed safely.
   *
   * @param paymentId - The id of the payment to cancel.
   */
  async cancelPayment(paymentId: string): Promise<void> {
    try {
      const payment = await this.paymentRepository.findById(paymentId);

      if (!payment) {
        this.logger.warn(`Cancel requested for unknown payment ${paymentId}`);
        return;
      }

      await this.paymentRepository.updateStatus(paymentId, 'CANCELED');
    } catch (error) {
      this.logger.error(
        `Failed to cancel payment ${paymentId}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  private toResponse(payment: Payment): PaymentResponseDto {
    return {
      id: payment.id,
      orderId: payment.orderId,
      amount: toNumber(payment.amount) ?? 0,
      status: payment.status,
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    };
  }
}
