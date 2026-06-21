import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { CreatePaymentDto, PaymentResponseDto } from './payment.dto';
import { PaymentPort } from './payment.port';
import { PAYMENT_PORT } from './payment.token';

/**
 * HTTP adapter for {@link PaymentPort}.
 *
 * This implementation replaces the local in-process PaymentService. It calls
 * the standalone Payment microservice over HTTP while keeping the exact same
 * port contract. Because the port and DTOs are unchanged, the Order module
 * requires zero modifications.
 */
@Injectable()
export class PaymentClientRestImpl implements PaymentPort {
  constructor(private readonly httpService: HttpService) {}

  private get baseUrl(): string {
    const url = process.env.PAYMENT_SERVICE_URL;
    if (!url) {
      throw new Error('PAYMENT_SERVICE_URL environment variable is not set');
    }
    return url;
  }

  async createPayment(dto: CreatePaymentDto): Promise<PaymentResponseDto> {
    const response = await firstValueFrom(
      this.httpService.post<PaymentResponseDto>(
        `${this.baseUrl}/api/v1/payments`,
        dto,
      ),
    );
    return response.data;
  }

  async cancelPayment(paymentId: string): Promise<void> {
    await firstValueFrom(
      this.httpService.put<PaymentResponseDto>(
        `${this.baseUrl}/api/v1/payments/${paymentId}/status`,
        { status: 'CANCELED' },
      ),
    );
  }
}

export { PAYMENT_PORT };
