import { Injectable } from '@nestjs/common';
import type { Payment } from '../database';
import { PrismaService } from '../database';

export type PaymentCreateData = {
  id: string;
  orderId: string;
  amount: number;
  status: string;
};

@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: PaymentCreateData): Promise<Payment> {
    return this.prisma.payment.create({ data });
  }

  findById(id: string): Promise<Payment | null> {
    return this.prisma.payment.findUnique({ where: { id } });
  }

  updateStatus(id: string, status: string): Promise<Payment> {
    return this.prisma.payment.update({
      where: { id },
      data: { status },
    });
  }
}
