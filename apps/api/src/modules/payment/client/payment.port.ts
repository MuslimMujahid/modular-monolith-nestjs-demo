import { CreatePaymentDto } from './payment.dto';
import { PaymentResponseDto } from './payment.dto';

/**
 * Public port (contract) exposed by the Payment bounded context.
 *
 * In a modular monolith, the *client* package defines ports and the *impl*
 * package provides an adapter. Other bounded contexts should depend only on
 * this interface and on the {@link PAYMENT_PORT} injection token, which keeps
 * the implementation hidden and prevents accidental coupling between contexts.
 */
export interface PaymentPort {
  /**
   * Create and persist a payment for the given order.
   *
   * @param dto - Payment creation request.
   * @returns The persisted payment DTO.
   */
  createPayment(dto: CreatePaymentDto): Promise<PaymentResponseDto>;

  /**
   * Cancel an existing payment.
   *
   * This operation is intentionally forgiving: if the payment cannot be found
   * or the update fails, the error is logged and swallowed. This mirrors the
   * behavior expected when an order cancellation triggers downstream payment
   * cleanup and should not roll back the overall order operation.
   *
   * @param paymentId - The unique identifier of the payment to cancel.
   */
  cancelPayment(paymentId: string): Promise<void>;
}
