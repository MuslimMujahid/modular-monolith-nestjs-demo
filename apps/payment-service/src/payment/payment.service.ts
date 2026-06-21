import { Injectable, Logger } from '@nestjs/common';
import type { Payment } from '../database';
import { generateId, NotFoundException, toNumber } from '../shared';
import {
  CreatePaymentDto,
  PaymentResponseDto,
  UpdatePaymentStatusDto,
} from './payment.dto';
import { PaymentRepository } from './payment.repository';

/**
 * Application service for the standalone Payment microservice.
 *
 * This service no longer implements a shared port; it is the implementation
 * behind a REST API. The DTO shapes are kept identical to the original modular
 * monolith client contract so migration is transparent to callers.
 */
@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(private readonly paymentRepository: PaymentRepository) {}

  async createPayment(dto: CreatePaymentDto): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepository.create({
      id: generateId(),
      orderId: dto.orderId,
      amount: dto.amount,
      status: 'PAID',
    });

    return this.toResponse(payment);
  }

  async getPayment(id: string): Promise<PaymentResponseDto> {
    const payment = await this.paymentRepository.findById(id);

    if (!payment) {
      throw new NotFoundException(`Payment with id ${id} not found`);
    }

    return this.toResponse(payment);
  }

  async updatePaymentStatus(
    id: string,
    dto: UpdatePaymentStatusDto,
  ): Promise<PaymentResponseDto> {
    await this.getPayment(id);

    const updated = await this.paymentRepository.updateStatus(id, dto.status);

    return this.toResponse(updated);
  }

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
