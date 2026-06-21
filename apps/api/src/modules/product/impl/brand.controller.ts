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
  BrandResponseDto,
  CreateBrandDto,
  UpdateBrandDto,
} from '@product/client';
import { ProductService } from './product.service';

/**
 * @fileoverview
 * HTTP controller for the Brand aggregate.
 *
 * This controller belongs to `product-impl` because it is an internal
 * delivery mechanism. It exposes CRUD endpoints under `/api/v1/brands`
 * and delegates all domain logic to `ProductService`. The controller does
 * not contain business rules; it only adapts HTTP requests/responses.
 *
 * In the modular monolith pattern, controllers are bundled inside the
 * implementation package so that other bounded contexts cannot import
 * them directly. Cross-context communication should go through the
 * `ProductPort` contract instead.
 */
@Controller('/api/v1/brands')
export class BrandController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Create a new brand.
   * @param dto - Brand creation payload.
   * @returns The created brand.
   */
  @Post()
  create(@Body() dto: CreateBrandDto): Promise<BrandResponseDto> {
    return this.productService.createBrand(dto);
  }

  /**
   * List all brands.
   * @returns Array of brands.
   */
  @Get()
  findAll(): Promise<BrandResponseDto[]> {
    return this.productService.findAllBrands();
  }

  /**
   * Find a brand by id.
   * @param id - Brand UUID.
   * @returns The matching brand.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<BrandResponseDto> {
    return this.productService.findBrandById(id);
  }

  /**
   * Update a brand by id.
   * @param id - Brand UUID.
   * @param dto - Partial brand update payload.
   * @returns The updated brand.
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateBrandDto,
  ): Promise<BrandResponseDto> {
    return this.productService.updateBrand(id, dto);
  }

  /**
   * Delete a brand by id.
   * @param id - Brand UUID.
   * @returns The deleted brand.
   */
  @Delete(':id')
  remove(@Param('id') id: string): Promise<BrandResponseDto> {
    return this.productService.deleteBrand(id);
  }
}
