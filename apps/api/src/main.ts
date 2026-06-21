import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

/**
 * Bootstrap the aggregator application.
 *
 * This single NestJS application composes every bounded-context implementation
 * module into one deployable monolith. Each module still communicates with the
 * others only through the client packages, preserving the modular monolith
 * boundary rules.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Global validation pipe: every request DTO is validated according to the
  // class-validator decorators defined in the client packages.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger aggregates every controller registered by the imported modules,
  // presenting a single unified API surface (just like a microservice gateway).
  const config = new DocumentBuilder()
    .setTitle('Modular Monolith E-Commerce Demo')
    .setDescription(
      'NestJS port of the ProgrammerZamanNow modular monolith demo',
    )
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger UI: http://localhost:${port}/api/docs`);
}

void bootstrap();
