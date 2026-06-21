# Modular Monolith E-Commerce Demo (NestJS)

This repository is a **NestJS / TypeScript port** of the [ProgrammerZamanNow/modular-monolith-demo](https://github.com/ProgrammerZamanNow/modular-monolith-demo) Java/Spring Boot project.

It demonstrates how to build a **Modular Monolith** architecture: the application is deployed as a single unit, but the codebase is strictly split into bounded contexts. Each context publishes a lightweight **client module** (interfaces + DTOs) and hides its implementation behind a **NestJS module**. Cross-context communication happens only through the client modules, making future extraction to microservices straightforward.

## Tech Stack

- **NestJS** – progressive Node.js framework
- **pnpm** – fast, disk-space-efficient package manager
- **Turborepo** – monorepo task orchestration and caching
- **Prisma** – type-safe ORM
- **PostgreSQL** – single database, module-owned tables
- **Docker / Docker Compose** – containerized local deployment
- **Swagger** – aggregated API documentation
- **@nestjs/event-emitter** – internal event-driven notifications

## Monorepo Structure

```text
.
├── apps/
│   └── api/
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts          # Aggregator / composition root
│       │   ├── shared/                # Shared utilities, base exceptions
│       │   ├── database/              # Prisma schema + PrismaModule
│       │   └── modules/
│       │       ├── customer/
│       │       │   ├── client/        # DTOs + port + token
│       │       │   └── impl/          # NestJS module (controller/service/repo)
│       │       ├── product/
│       │       │   ├── client/
│       │       │   └── impl/
│       │       ├── payment/
│       │       │   ├── client/
│       │       │   └── impl/
│       │       ├── notification/
│       │       │   ├── client/        # DTOs + port + token + event contract
│       │       │   └── impl/          # Event listener + persistence
│       │       └── order/
│       │           ├── client/        # Order DTOs
│       │           └── impl/          # Order orchestrator
│       ├── package.json
│       └── ...
├── docker-compose.yml
├── Dockerfile
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
└── README.md
```

## Architecture Rules

1. **Implementation modules are the only surface wired by the aggregator.**
   Only `apps/api/src/app.module.ts` imports `*-impl` paths.
2. **Bounded contexts depend only on client modules.**
   For example, `order/impl` imports `@product/client`, never `@product/impl`.
3. **Client modules contain no implementation details.**
   They export interfaces/ports, DTOs, dependency-injection tokens, and event payloads only.
4. **Database tables are owned by one context.**
   All tables live in a single PostgreSQL schema, but no code crosses repository boundaries.
5. **Internal events decouple side effects.**
   Order calls `NotificationPort.sendNotification()`, which publishes an event processed asynchronously by `notification/impl`.

## Getting Started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9
- Docker & Docker Compose (optional, for PostgreSQL)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up the database

Start PostgreSQL with Docker Compose:

```bash
docker-compose up -d postgres
```

Copy the example environment file:

```bash
cp .env.example .env
```

Generate the Prisma client and run migrations:

```bash
pnpm db:generate
pnpm db:migrate
```

Optionally seed sample data:

```bash
pnpm db:seed
```

### 3. Run the application

Development mode (watches all workspace packages):

```bash
pnpm dev
```

Or build first and then start:

```bash
pnpm build
pnpm start
```

The API is available at `http://localhost:3000`.
Swagger UI is at `http://localhost:3000/api/docs`.

### 4. Run with Docker Compose

```bash
docker-compose up --build
```

## Demo API Flow

1. Create a customer: `POST /api/v1/customers`
2. Create a brand: `POST /api/v1/brands`
3. Create a category: `POST /api/v1/categories`
4. Create a product: `POST /api/v1/products`
5. Create an order: `POST /api/v1/orders`
   - The order module validates the customer and product stock, reduces stock, creates a payment, and fires a notification event.
6. Cancel an order: `POST /api/v1/orders/{id}/cancel`
   - Restores product stock and cancels the payment.

## Module Boundaries

A lightweight boundary check (`scripts/check-module-boundaries.js`) enforces the modular monolith rules:

- Files under `modules/*/client/` may not import any `*/impl` path alias.
- Files under `modules/*/impl/` may not import another context's `*/impl` path alias.
- Only `apps/api/src/app.module.ts` may import implementation modules.

Run it with:

```bash
pnpm check:boundaries
```

For production codebases consider dependency-cruiser or Nx module-boundary rules.

## License

Unlicensed – demo code only.
