import { Injectable } from '@nestjs/common';
import { BadRequestException, NotFoundException, toNumber } from '@shared';
import {
  BrandResponseDto,
  CategoryResponseDto,
  CreateBrandDto,
  CreateCategoryDto,
  CreateProductDto,
  ProductClientResponseDto,
  ProductPort,
  ProductResponseDto,
  UpdateBrandDto,
  UpdateCategoryDto,
  UpdateProductDto,
} from '@product/client';
import type { Brand, Category } from '@database';
import { ProductRepository, ProductWithRelations } from './product.repository';

/**
 * @fileoverview
 * Domain service for the Product bounded context.
 *
 * This class implements the {@link ProductPort} interface defined in the
 * `product-client` package. It is the only implementation of that port in
 * this monolith, and it is wired into the NestJS DI container by
 * `ProductModule` using the `PRODUCT_PORT` injection token.
 *
 * Because other bounded contexts depend only on the `ProductPort` interface,
 * they remain decoupled from this concrete class, from Prisma, and from
 * HTTP concerns. This is the core of the modular monolith pattern
 * demonstrated here: client packages define contracts, impl packages
 * provide concrete behavior, and the DI container glues them together at
 * application startup.
 */
@Injectable()
export class ProductService implements ProductPort {
  constructor(private readonly repository: ProductRepository) {}

  // -------------------------------------------------------------------------
  // Brand CRUD
  // -------------------------------------------------------------------------

  /**
   * Create a new brand.
   * @param dto - Brand creation data.
   * @returns The created brand response DTO.
   */
  async createBrand(dto: CreateBrandDto): Promise<BrandResponseDto> {
    const brand = await this.repository.createBrand({ name: dto.name });
    return this.mapBrand(brand);
  }

  /**
   * Find all brands.
   * @returns Array of brand response DTOs.
   */
  async findAllBrands(): Promise<BrandResponseDto[]> {
    const brands = await this.repository.findAllBrands();
    return brands.map((b) => this.mapBrand(b));
  }

  /**
   * Find a single brand by id.
   * @param id - Brand UUID.
   * @returns The brand response DTO.
   * @throws {NotFoundException} If the brand does not exist.
   */
  async findBrandById(id: string): Promise<BrandResponseDto> {
    const brand = await this.repository.findBrandById(id);
    if (!brand) {
      throw new NotFoundException(`Brand with id ${id} not found`);
    }
    return this.mapBrand(brand);
  }

  /**
   * Update a brand by id.
   * @param id - Brand UUID.
   * @param dto - Partial brand update data.
   * @returns The updated brand response DTO.
   * @throws {NotFoundException} If the brand does not exist.
   */
  async updateBrand(
    id: string,
    dto: UpdateBrandDto,
  ): Promise<BrandResponseDto> {
    await this.findBrandById(id);
    const brand = await this.repository.updateBrand(id, { name: dto.name });
    return this.mapBrand(brand);
  }

  /**
   * Delete a brand by id.
   * @param id - Brand UUID.
   * @returns The deleted brand response DTO.
   * @throws {NotFoundException} If the brand does not exist.
   */
  async deleteBrand(id: string): Promise<BrandResponseDto> {
    await this.findBrandById(id);
    const brand = await this.repository.deleteBrand(id);
    return this.mapBrand(brand);
  }

  // -------------------------------------------------------------------------
  // Category CRUD
  // -------------------------------------------------------------------------

  /**
   * Create a new category.
   * @param dto - Category creation data.
   * @returns The created category response DTO.
   */
  async createCategory(dto: CreateCategoryDto): Promise<CategoryResponseDto> {
    const category = await this.repository.createCategory({ name: dto.name });
    return this.mapCategory(category);
  }

  /**
   * Find all categories.
   * @returns Array of category response DTOs.
   */
  async findAllCategories(): Promise<CategoryResponseDto[]> {
    const categories = await this.repository.findAllCategories();
    return categories.map((c) => this.mapCategory(c));
  }

  /**
   * Find a single category by id.
   * @param id - Category UUID.
   * @returns The category response DTO.
   * @throws {NotFoundException} If the category does not exist.
   */
  async findCategoryById(id: string): Promise<CategoryResponseDto> {
    const category = await this.repository.findCategoryById(id);
    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }
    return this.mapCategory(category);
  }

  /**
   * Update a category by id.
   * @param id - Category UUID.
   * @param dto - Partial category update data.
   * @returns The updated category response DTO.
   * @throws {NotFoundException} If the category does not exist.
   */
  async updateCategory(
    id: string,
    dto: UpdateCategoryDto,
  ): Promise<CategoryResponseDto> {
    await this.findCategoryById(id);
    const category = await this.repository.updateCategory(id, {
      name: dto.name,
    });
    return this.mapCategory(category);
  }

  /**
   * Delete a category by id.
   * @param id - Category UUID.
   * @returns The deleted category response DTO.
   * @throws {NotFoundException} If the category does not exist.
   */
  async deleteCategory(id: string): Promise<CategoryResponseDto> {
    await this.findCategoryById(id);
    const category = await this.repository.deleteCategory(id);
    return this.mapCategory(category);
  }

  // -------------------------------------------------------------------------
  // Product CRUD
  // -------------------------------------------------------------------------

  /**
   * Create a new product.
   * @param dto - Product creation data.
   * @returns The created product response DTO.
   * @throws {NotFoundException} If the referenced brand or category is missing.
   */
  async createProduct(dto: CreateProductDto): Promise<ProductResponseDto> {
    await this.verifyBrandAndCategory(dto.brandId, dto.categoryId);
    const product = await this.repository.createProduct({
      name: dto.name,
      description: dto.description,
      price: dto.price,
      stock: dto.stock,
      brand: { connect: { id: dto.brandId } },
      category: { connect: { id: dto.categoryId } },
    });
    return this.mapProduct(product);
  }

  /**
   * Find all products.
   * @returns Array of product response DTOs.
   */
  async findAllProducts(): Promise<ProductResponseDto[]> {
    const products = await this.repository.findAllProducts();
    return products.map((p) => this.mapProduct(p));
  }

  /**
   * Find a single product by id.
   * @param id - Product UUID.
   * @returns The product response DTO.
   * @throws {NotFoundException} If the product does not exist.
   */
  async findProductById(id: string): Promise<ProductResponseDto> {
    const product = await this.repository.findProductById(id);
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    return this.mapProduct(product);
  }

  /**
   * Update a product by id.
   * @param id - Product UUID.
   * @param dto - Partial product update data.
   * @returns The updated product response DTO.
   * @throws {NotFoundException} If the product or referenced
   *         brand/category is missing.
   */
  async updateProduct(
    id: string,
    dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    await this.findProductById(id);

    if (dto.brandId || dto.categoryId) {
      await this.verifyBrandAndCategory(dto.brandId, dto.categoryId);
    }

    const product = await this.repository.updateProduct(id, {
      name: dto.name,
      description: dto.description,
      price: dto.price,
      stock: dto.stock,
      brand: dto.brandId ? { connect: { id: dto.brandId } } : undefined,
      category: dto.categoryId
        ? { connect: { id: dto.categoryId } }
        : undefined,
    });

    return this.mapProduct(product);
  }

  /**
   * Delete a product by id.
   * @param id - Product UUID.
   * @returns The deleted product response DTO.
   * @throws {NotFoundException} If the product does not exist.
   */
  async deleteProduct(id: string): Promise<ProductResponseDto> {
    await this.findProductById(id);
    const product = await this.repository.deleteProduct(id);
    return this.mapProduct(product);
  }

  // -------------------------------------------------------------------------
  // ProductPort implementation
  // -------------------------------------------------------------------------

  /**
   * @inheritdoc
   *
   * Returns a lightweight product DTO for other bounded contexts.
   */
  async getProduct(id: string): Promise<ProductClientResponseDto | null> {
    const product = await this.repository.findProductById(id);
    if (!product) {
      return null;
    }
    return {
      id: product.id,
      name: product.name,
      price: toNumber(product.price) ?? 0,
      stock: product.stock,
    };
  }

  /**
   * @inheritdoc
   *
   * Decrements product stock. The caller is responsible for ensuring that
   * the quantity is positive (class-validator should enforce this).
   */
  async reduceStock(id: string, quantity: number): Promise<void> {
    const product = await this.repository.findProductById(id);
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for product ${id}: requested ${quantity}, available ${product.stock}`,
      );
    }
    await this.repository.updateProduct(id, {
      stock: { decrement: quantity },
    });
  }

  /**
   * @inheritdoc
   *
   * Increments product stock, for example on order cancellation.
   */
  async restoreStock(id: string, quantity: number): Promise<void> {
    const product = await this.repository.findProductById(id);
    if (!product) {
      throw new NotFoundException(`Product with id ${id} not found`);
    }
    await this.repository.updateProduct(id, {
      stock: { increment: quantity },
    });
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  private mapBrand(brand: Brand): BrandResponseDto {
    return {
      id: brand.id,
      name: brand.name,
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt,
    };
  }

  private mapCategory(category: Category): CategoryResponseDto {
    return {
      id: category.id,
      name: category.name,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    };
  }

  private mapProduct(product: ProductWithRelations): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description ?? null,
      price: toNumber(product.price) ?? 0,
      stock: product.stock,
      brand: this.mapBrand(product.brand),
      category: this.mapCategory(product.category),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private async verifyBrandAndCategory(
    brandId?: string,
    categoryId?: string,
  ): Promise<void> {
    if (brandId) {
      const brand = await this.repository.findBrandById(brandId);
      if (!brand) {
        throw new NotFoundException(`Brand with id ${brandId} not found`);
      }
    }
    if (categoryId) {
      const category = await this.repository.findCategoryById(categoryId);
      if (!category) {
        throw new NotFoundException(`Category with id ${categoryId} not found`);
      }
    }
  }
}
