import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import {
  CreateProductDto,
  ProductResponseDto,
  UpdateProductDto,
} from '@product/client';
import { ProductService } from './product.service';

/**
 * @fileoverview
 * HTTP controller for the Product aggregate.
 *
 * This controller belongs to `product-impl` because it is an internal
 * delivery mechanism. It exposes CRUD endpoints under `/api/v1/products`
 * and delegates all domain logic to `ProductService`. The controller does
 * not contain business rules; it only adapts HTTP requests/responses.
 *
 * In the modular monolith pattern, controllers are bundled inside the
 * implementation package so that other bounded contexts cannot import
 * them directly. Cross-context communication should go through the
 * `ProductPort` contract instead.
 */
@Controller('/api/v1/products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Create a new product.
   * @param dto - Product creation payload.
   * @returns The created product.
   */
  @Post()
  create(@Body() dto: CreateProductDto): Promise<ProductResponseDto> {
    return this.productService.createProduct(dto);
  }

  /**
   * List all products.
   * @returns Array of products.
   */
  @Get()
  findAll(): Promise<ProductResponseDto[]> {
    return this.productService.findAllProducts();
  }

  /**
   * Find a product by id.
   * @param id - Product UUID.
   * @returns The matching product.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<ProductResponseDto> {
    return this.productService.findProductById(id);
  }

  /**
   * Update a product by id.
   * @param id - Product UUID.
   * @param dto - Partial product update payload.
   * @returns The updated product.
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productService.updateProduct(id, dto);
  }

  /**
   * Delete a product by id.
   * @param id - Product UUID.
   * @returns The deleted product.
   */
  @Delete(':id')
  remove(@Param('id') id: string): Promise<ProductResponseDto> {
    return this.productService.deleteProduct(id);
  }
}
