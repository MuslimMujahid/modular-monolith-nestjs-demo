import { Injectable } from '@nestjs/common';
import { NotificationEventPayload } from '@notification/client';
import { Notification, PrismaService } from '@database';
import { generateId } from '@shared';

/**
 * Repository responsible for persisting {@link Notification} records.
 *
 * The repository belongs to the notification implementation package and shields
 * the domain service from direct database concerns. It translates the thin
 * domain event payload into a persistence operation using the shared Prisma
 * service.
 */
@Injectable()
export class NotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Persists a notification from the domain event payload.
   *
   * @param payload - The event payload containing the notification target and message.
   * @returns The persisted notification entity.
   */
  async create(payload: NotificationEventPayload): Promise<Notification> {
    return this.prisma.notification.create({
      data: {
        id: generateId(),
        target: payload.target,
        message: payload.message,
      },
    });
  }
}
