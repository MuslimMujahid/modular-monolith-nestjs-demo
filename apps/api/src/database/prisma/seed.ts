import { PrismaClient } from './generated/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  // Seed a sample brand and category so product creation works out of the box.
  const brand = await prisma.brand.upsert({
    where: { name: 'Default Brand' },
    update: {},
    create: { name: 'Default Brand' },
  });

  const category = await prisma.category.upsert({
    where: { name: 'Default Category' },
    update: {},
    create: { name: 'Default Category' },
  });

  // Seed a sample product with some stock.
  await prisma.product.create({
    data: {
      name: 'Sample Product',
      description: 'A sample product for demo purposes',
      price: 99.99,
      stock: 100,
      brandId: brand.id,
      categoryId: category.id,
    },
  });

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
