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
  CategoryResponseDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@product/client';
import { ProductService } from './product.service';

/**
 * @fileoverview
 * HTTP controller for the Category aggregate.
 *
 * This controller belongs to `product-impl` because it is an internal
 * delivery mechanism. It exposes CRUD endpoints under `/api/v1/categories`
 * and delegates all domain logic to `ProductService`. The controller does
 * not contain business rules; it only adapts HTTP requests/responses.
 *
 * In the modular monolith pattern, controllers are bundled inside the
 * implementation package so that other bounded contexts cannot import
 * them directly. Cross-context communication should go through the
 * `ProductPort` contract instead.
 */
@Controller('/api/v1/categories')
export class CategoryController {
  constructor(private readonly productService: ProductService) {}

  /**
   * Create a new category.
   * @param dto - Category creation payload.
   * @returns The created category.
   */
  @Post()
  create(@Body() dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    return this.productService.createCategory(dto);
  }

  /**
   * List all categories.
   * @returns Array of categories.
   */
  @Get()
  findAll(): Promise<CategoryResponseDto[]> {
    return this.productService.findAllCategories();
  }

  /**
   * Find a category by id.
   * @param id - Category UUID.
   * @returns The matching category.
   */
  @Get(':id')
  findOne(@Param('id') id: string): Promise<CategoryResponseDto> {
    return this.productService.findCategoryById(id);
  }

  /**
   * Update a category by id.
   * @param id - Category UUID.
   * @param dto - Partial category update payload.
   * @returns The updated category.
   */
  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    return this.productService.updateCategory(id, dto);
  }

  /**
   * Delete a category by id.
   * @param id - Category UUID.
   * @returns The deleted category.
   */
  @Delete(':id')
  remove(@Param('id') id: string): Promise<CategoryResponseDto> {
    return this.productService.deleteCategory(id);
  }
}
