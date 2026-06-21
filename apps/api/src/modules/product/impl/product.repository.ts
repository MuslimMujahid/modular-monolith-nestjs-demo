import { Injectable } from '@nestjs/common';
import { PrismaService } from '@database';
import type { Brand, Category, Product } from '@database';

/**
 * @fileoverview
 * Repository for the Product bounded context.
 *
 * This class encapsulates all Prisma queries related to Brand, Category,
 * and Product entities. It is intentionally thin: it delegates persistence
 * concerns to the shared `PrismaService` and keeps the domain service
 * (`ProductService`) free of direct database dependencies.
 *
 * Repository classes belong to `product-impl` because they are an internal
 * implementation detail. Other bounded contexts must never import this file;
 * they interact with the Product context through the `ProductPort` interface
 * exposed by `@modular/client`.
 */
@Injectable()
export class ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  // -------------------------------------------------------------------------
  // Brand
  // -------------------------------------------------------------------------

  /**
   * Persist a new brand.
   * @param data - Brand creation input.
   * @returns The created Brand record.
   */
  createBrand(data: { name: string }): Promise<Brand> {
    return this.prisma.brand.create({ data });
  }

  /**
   * Find a brand by its unique id.
   * @param id - Brand UUID.
   * @returns The Brand record, or `null` if not found.
   */
  findBrandById(id: string): Promise<Brand | null> {
    return this.prisma.brand.findUnique({ where: { id } });
  }

  /**
   * List all brands, ordered by creation date (newest first).
   * @returns Array of Brand records.
   */
  findAllBrands(): Promise<Brand[]> {
    return this.prisma.brand.findMany({ orderBy: { createdAt: 'desc' } });
  }

  /**
   * Update an existing brand.
   * @param id - Brand UUID.
   * @param data - Brand update input.
   * @returns The updated Brand record.
   */
  updateBrand(id: string, data: { name?: string }): Promise<Brand> {
    return this.prisma.brand.update({ where: { id }, data });
  }

  /**
   * Delete a brand by its unique id.
   * @param id - Brand UUID.
   * @returns The deleted Brand record.
   */
  deleteBrand(id: string): Promise<Brand> {
    return this.prisma.brand.delete({ where: { id } });
  }

  // -------------------------------------------------------------------------
  // Category
  // -------------------------------------------------------------------------

  /**
   * Persist a new category.
   * @param data - Category creation input.
   * @returns The created Category record.
   */
  createCategory(data: { name: string }): Promise<Category> {
    return this.prisma.category.create({ data });
  }

  /**
   * Find a category by its unique id.
   * @param id - Category UUID.
   * @returns The Category record, or `null` if not found.
   */
  findCategoryById(id: string): Promise<Category | null> {
    return this.prisma.category.findUnique({ where: { id } });
  }

  /**
   * List all categories, ordered by creation date (newest first).
   * @returns Array of Category records.
   */
  findAllCategories(): Promise<Category[]> {
    return this.prisma.category.findMany({ orderBy: { createdAt: 'desc' } });
  }

  /**
   * Update an existing category.
   * @param id - Category UUID.
   * @param data - Category update input.
   * @returns The updated Category record.
   */
  updateCategory(id: string, data: { name?: string }): Promise<Category> {
    return this.prisma.category.update({ where: { id }, data });
  }

  /**
   * Delete a category by its unique id.
   * @param id - Category UUID.
   * @returns The deleted Category record.
   */
  deleteCategory(id: string): Promise<Category> {
    return this.prisma.category.delete({ where: { id } });
  }

  // -------------------------------------------------------------------------
  // Product
  // -------------------------------------------------------------------------

  /**
   * Persist a new product.
   * @param data - Product creation input.
   * @returns The created Product record with brand and category populated.
   */
  createProduct(data: ProductCreateInput): Promise<ProductWithRelations> {
    return this.prisma.product.create({
      data,
      include: { brand: true, category: true },
    });
  }

  /**
   * Find a product by its unique id.
   * @param id - Product UUID.
   * @returns The Product record with brand and category populated, or `null`.
   */
  findProductById(id: string): Promise<ProductWithRelations | null> {
    return this.prisma.product.findUnique({
      where: { id },
      include: { brand: true, category: true },
    });
  }

  /**
   * List all products, ordered by creation date (newest first), with brand
   * and category populated.
   * @returns Array of Product records.
   */
  findAllProducts(): Promise<ProductWithRelations[]> {
    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      include: { brand: true, category: true },
    });
  }

  /**
   * Update an existing product.
   * @param id - Product UUID.
   * @param data - Product update input.
   * @returns The updated Product record with brand and category populated.
   */
  updateProduct(
    id: string,
    data: ProductUpdateInput,
  ): Promise<ProductWithRelations> {
    return this.prisma.product.update({
      where: { id },
      data,
      include: { brand: true, category: true },
    });
  }

  /**
   * Delete a product by its unique id.
   * @param id - Product UUID.
   * @returns The deleted Product record with brand and category populated.
   */
  deleteProduct(id: string): Promise<ProductWithRelations> {
    return this.prisma.product.delete({
      where: { id },
      include: { brand: true, category: true },
    });
  }
}

/**
 * Product record with its brand and category relations loaded.
 */
export type ProductWithRelations = Product & {
  brand: Brand;
  category: Category;
};

/**
 * Input shape accepted when creating a Product through the repository.
 */
type ProductCreateInput = {
  name: string;
  description?: string;
  price: number;
  stock: number;
  brand: { connect: { id: string } };
  category: { connect: { id: string } };
};

/**
 * Input shape accepted when updating a Product through the repository.
 */
type ProductUpdateInput = {
  name?: string;
  description?: string;
  price?: number;
  stock?: number | { increment: number } | { decrement: number };
  brand?: { connect: { id: string } };
  category?: { connect: { id: string } };
};
