import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { PaymentResponseDto, UpdatePaymentStatusDto } from '@payment/client';
import { PaymentService } from './payment.service';

/**
 * HTTP controller for the Payment bounded context.
 *
 * Controllers belong to the *impl* package because they expose the module's
 * behavior over the transport layer. Other contexts must not depend on this
 * controller; they should interact with the {@link PaymentPort} contract
 * exposed by `@modular/client` instead.
 */
@Controller('/api/v1/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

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
