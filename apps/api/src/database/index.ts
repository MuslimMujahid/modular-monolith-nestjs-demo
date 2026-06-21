export * from './prisma.module';
export * from './prisma.service';

// Re-export the generated Prisma types so consumers can use them for type safety
// without importing directly from the generated output path.
export type {
  Customer,
  Product,
  Brand,
  Category,
  Payment,
  Notification,
  Order,
  OrderItem,
} from './prisma/generated/client';
