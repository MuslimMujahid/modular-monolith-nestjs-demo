import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common';
import {
  CreatePaymentDto,
  PaymentResponseDto,
  UpdatePaymentStatusDto,
} from './payment.dto';
import { PaymentService } from './payment.service';

/**
 * REST API surface of the standalone Payment microservice.
 *
 * The path layout intentionally matches the original modular monolith
 * controller so that callers only need to change the base URL.
 */
@Controller('/api/v1/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  /**
   * Create a payment for an order.
   *
   * @param dto - Payment creation request.
   * @returns The persisted payment.
   */
  @Post()
  createPayment(@Body() dto: CreatePaymentDto): Promise<PaymentResponseDto> {
    return this.paymentService.createPayment(dto);
  }

  /**
   * Retrieve a payment by id.
   *
   * @param id - The payment id.
   * @returns The payment DTO.
   */
  @Get(':id')
  getPayment(@Param('id') id: string): Promise<PaymentResponseDto> {
    return this.paymentService.getPayment(id);
  }

  /**
   * Update the status of a payment.
   *
   * @param id - The payment id.
   * @param dto - Status update request.
   * @returns The updated payment DTO.
   */
  @Put(':id/status')
  updatePaymentStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePaymentStatusDto,
  ): Promise<PaymentResponseDto> {
    return this.paymentService.updatePaymentStatus(id, dto);
  }
}
