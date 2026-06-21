import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

/**
 * @fileoverview
 * Data Transfer Objects (DTOs) for the Product bounded context.
 *
 * In the modular monolith pattern, the `product-client` package contains only
 * contracts (DTOs, interfaces, tokens). Other bounded contexts import these
 * contracts to communicate with the Product context without coupling
 * themselves to the implementation details located in `product-impl`.
 *
 * This ensures compile-time boundaries: implementation changes such as
 * switching from Prisma to TypeORM, or from REST to gRPC, do not force
 * consumer contexts to recompile.
 */

// ---------------------------------------------------------------------------
// Brand DTOs
// ---------------------------------------------------------------------------

/**
 * Input contract for creating a new brand.
 */
export class CreateBrandDto {
  /**
   * Human-readable brand name. Must be a non-empty string.
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}

/**
 * Input contract for updating an existing brand.
 * All fields are optional because PATCH-style updates may be partial.
 */
export class UpdateBrandDto {
  /**
   * Updated brand name. Optional on updates.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;
}

/**
 * Output contract returned by brand endpoints.
 */
export class BrandResponseDto {
  id!: string;
  name!: string;
  createdAt!: Date;
  updatedAt!: Date;
}

// ---------------------------------------------------------------------------
// Category DTOs
// ---------------------------------------------------------------------------

/**
 * Input contract for creating a new category.
 */
export class CreateCategoryDto {
  /**
   * Human-readable category name. Must be a non-empty string.
   */
  @IsString()
  @IsNotEmpty()
  name!: string;
}

/**
 * Input contract for updating an existing category.
 * All fields are optional because PATCH-style updates may be partial.
 */
export class UpdateCategoryDto {
  /**
   * Updated category name. Optional on updates.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;
}

/**
 * Output contract returned by category endpoints.
 */
export class CategoryResponseDto {
  id!: string;
  name!: string;
  createdAt!: Date;
  updatedAt!: Date;
}

// ---------------------------------------------------------------------------
// Product DTOs
// ---------------------------------------------------------------------------

/**
 * Input contract for creating a new product.
 */
export class CreateProductDto {
  /**
   * Human-readable product name.
   */
  @IsString()
  @IsNotEmpty()
  name!: string;

  /**
   * Optional long-form product description.
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * Unit price. Must be a non-negative number.
   */
  @IsNumber()
  @Min(0)
  price!: number;

  /**
   * Available stock quantity. Must be a non-negative integer.
   */
  @IsNumber()
  @Min(0)
  stock!: number;

  /**
   * Foreign key referencing the owning brand.
   */
  @IsUUID()
  brandId!: string;

  /**
   * Foreign key referencing the owning category.
   */
  @IsUUID()
  categoryId!: string;
}

/**
 * Input contract for updating an existing product.
 * All fields are optional because PATCH-style updates may be partial.
 */
export class UpdateProductDto {
  /**
   * Updated product name.
   */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  /**
   * Updated product description.
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * Updated unit price. Must be a non-negative number.
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  /**
   * Updated stock quantity. Must be a non-negative integer.
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  /**
   * Updated brand reference.
   */
  @IsOptional()
  @IsUUID()
  brandId?: string;

  /**
   * Updated category reference.
   */
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}

/**
 * Output contract returned by product endpoints.
 */
export class ProductResponseDto {
  id!: string;
  name!: string;
  description!: string | null;
  price!: number;
  stock!: number;
  brand!: BrandResponseDto;
  category!: CategoryResponseDto;
  createdAt!: Date;
  updatedAt!: Date;
}
