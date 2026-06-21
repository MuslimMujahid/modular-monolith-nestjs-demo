import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { CreateOrderDto, OrderResponseDto } from '@order/client';
import { OrderService } from './order.service';

/**
 * HTTP adapter for the Order bounded context.
 *
 * The controller lives in the *impl* package because it exposes the module's
 * REST surface. It delegates all business logic to {@link OrderService}, which
 * in turn coordinates other bounded contexts exclusively through their client
 * packages. No `*-impl` package is imported here.
 */
@Controller('/api/v1/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  /**
   * Create a new order.
   *
   * @param dto - Validated creation payload.
   * @returns The created order with HTTP 201 Created.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateOrderDto): Promise<OrderResponseDto> {
    return this.orderService.createOrder(dto);
  }

  /**
   * Retrieve a single order by id.
   *
   * @param id - The order id from the URL.
   * @returns The order response DTO.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<OrderResponseDto> {
    return this.orderService.getOrderById(id);
  }

  /**
   * Cancel an existing order.
   *
   * @param id - The order id from the URL.
   * @returns The canceled order response DTO.
   */
  @Post(':id/cancel')
  cancel(@Param('id') id: string): Promise<OrderResponseDto> {
    return this.orderService.cancelOrder(id);
  }
}
