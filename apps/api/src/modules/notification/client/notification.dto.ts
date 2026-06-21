import { IsDate, IsNotEmpty, IsString } from 'class-validator';

/**
 * Command DTO used by other bounded contexts to request that a notification be sent.
 *
 * The client package intentionally only describes the contract; it contains no
 * infrastructure details such as transport or persistence. This keeps consumers
 * decoupled from the notification implementation.
 */
export class SendNotificationDto {
  /**
   * Recipient target of the notification (e.g. an email address, phone number,
   * or user identifier). The exact interpretation is owned by the notification
   * bounded context.
   */
  @IsString()
  @IsNotEmpty()
  target!: string;

  /**
   * Human-readable message body to deliver.
   */
  @IsString()
  @IsNotEmpty()
  message!: string;
}

/**
 * Response DTO representing a notification that has been persisted by the
 * notification bounded context.
 */
export class NotificationResponseDto {
  @IsString()
  id!: string;

  @IsString()
  target!: string;

  @IsString()
  message!: string;

  @IsDate()
  createdAt!: Date;

  @IsDate()
  updatedAt!: Date;
}
