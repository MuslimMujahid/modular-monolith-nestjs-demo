import { Module } from '@nestjs/common';
import { PrismaModule } from '@database';
import { PRODUCT_PORT } from '@product/client';
import { BrandController } from './brand.controller';
import { CategoryController } from './category.controller';
import { ProductController } from './product.controller';
import { ProductRepository } from './product.repository';
import { ProductService } from './product.service';

/**
 * @fileoverview
 * NestJS module for the Product bounded context implementation.
 *
 * This module belongs to `product-impl`. It wires together the controllers,
 * repository, and domain service that make up the Product context. It also
 * exports the `PRODUCT_PORT` token so that other modules can inject the
 * `ProductPort` contract from `@modular/client` and receive
 * the concrete `ProductService` at runtime.
 *
 * In the modular monolith pattern:
 * - `product-client` defines contracts (DTOs, interfaces, tokens).
 * - `product-impl` provides the concrete NestJS module.
 * - The aggregator application imports `ProductModule` once.
 * - Other bounded contexts depend only on `product-client` and use the
 *   `ProductPort` token; they never import `product-impl` directly.
 *
 * This separation enforces compile-time boundaries between contexts while
 * still allowing them to live in the same deployable unit.
 */
@Module({
  imports: [PrismaModule],
  controllers: [BrandController, CategoryController, ProductController],
  providers: [
    ProductService,
    ProductRepository,
    {
      provide: PRODUCT_PORT,
      useClass: ProductService,
    },
  ],
  exports: [PRODUCT_PORT],
})
export class ProductModule {}
