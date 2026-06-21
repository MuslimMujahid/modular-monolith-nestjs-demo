# Modular Monolith E-Commerce Demo (NestJS)

> **Branch:** `demo/payment-as-microservice`  
> This branch demonstrates extracting the Payment bounded context into a
> standalone microservice while keeping the Order module completely unchanged.

This repository is a **NestJS / TypeScript port** of the [ProgrammerZamanNow/modular-monolith-demo](https://github.com/ProgrammerZamanNow/modular-monolith-demo) Java/Spring Boot project.

It demonstrates how to build a **Modular Monolith** architecture: the application is deployed as a single unit, but the codebase is strictly split into bounded contexts. Each context publishes a lightweight **client module** (interfaces + DTOs) and hides its implementation behind a **NestJS module**. Cross-context communication happens only through the client modules, making future extraction to microservices straightforward.

## What's different on this branch?

On `main`, the Payment context lives inside `apps/api/src/modules/payment/impl` as an in-process NestJS module. On this branch:

1. **Payment implementation is removed from the monolith.**
   - `apps/api/src/modules/payment/impl` no longer exists.
   - The `Payment` model is removed from the aggregator's Prisma schema.
2. **A standalone Payment microservice is added.**
   - `apps/payment-service/` is a fully independent NestJS app with its own database.
   - It exposes the same REST endpoints (`POST /api/v1/payments`, `GET /api/v1/payments/:id`, `PUT /api/v1/payments/:id/status`).
3. **The aggregator binds `PAYMENT_PORT` to an HTTP REST adapter.**
   - `apps/api/src/modules/payment/client/payment-client.rest.ts` implements `PaymentPort` using `@nestjs/axios`.
   - The only change in `apps/api/src/app.module.ts` is swapping the local `PaymentModule` import for `HttpModule` + the remote adapter provider.
4. **The Order module requires zero code changes.**
   - `apps/api/src/modules/order/impl/order.service.ts` still injects `PAYMENT_PORT` and calls `createPayment()` / `cancelPayment()` exactly as before.
   - This proves the modular monolith promise: bounded contexts talk through stable contracts, so implementation relocation is transparent to callers.

## Tech Stack

- **NestJS** – progressive Node.js framework
- **pnpm** – fast, disk-space-efficient package manager
- **Turborepo** – monorepo task orchestration and caching
- **Prisma** – type-safe ORM
- **PostgreSQL** – single database for the monolith, separate database for the payment microservice
- **Docker / Docker Compose** – containerized local deployment
- **Swagger** – aggregated API documentation
- **@nestjs/event-emitter** – internal event-driven notifications
- **@nestjs/axios** – HTTP client for the remote payment adapter

## Monorepo Structure

```text
.
├── apps/
│   └── api/
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts          # aggregator / composition root
│       │   ├── shared/                # shared utilities, base exceptions
│       │   ├── database/              # Prisma schema + PrismaModule
│       │   └── modules/
│       │       ├── customer/client|impl
│       │       ├── product/client|impl
│       │       ├── payment/
│       │       │   ├── client/        # DTOs + port + token + REST adapter
│       │       │   └── impl/          # REMOVED (now in payment-service)
│       │       ├── notification/client|impl
│       │       └── order/client|impl  # UNCHANGED
│       └── ...
│   └── payment-service/               # standalone microservice
│       ├── src/
│       │   ├── main.ts
│       │   ├── app.module.ts
│       │   ├── database/              # own Prisma schema + PrismaModule
│       │   └── payment/               # controller + service + repository
│       └── Dockerfile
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
   For example, `order/impl` imports `@payment/client`, never the old `@payment/impl`.
3. **Client modules contain no implementation details.**
   They export interfaces/ports, DTOs, dependency-injection tokens, and event payloads only.
4. **Database tables are owned by one context.**
   The monolith DB no longer contains the `payments` table; payment data lives in the payment-service DB.
5. **Internal events decouple side effects.**
   Order calls `NotificationPort.sendNotification()`, which publishes an event processed asynchronously by `notification/impl`.
6. **External extraction is transparent to callers.**
   Order still depends on `PaymentPort` and `PAYMENT_PORT`; the runtime binding decides whether the adapter is local or remote.

## Getting Started

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9
- Docker & Docker Compose (optional, for PostgreSQL)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Set up the databases

Start both PostgreSQL instances with Docker Compose:

```bash
docker-compose up -d postgres payment-postgres
```

Copy the example environment file:

```bash
cp .env.example .env
```

Generate the Prisma clients and run migrations for both apps:

```bash
pnpm db:generate
pnpm --filter @modular-monolith/api db:migrate
pnpm --filter @modular-monolith/payment-service db:migrate
```

### 3. Run the services locally

In one terminal, start the payment microservice:

```bash
pnpm --filter @modular-monolith/payment-service start:dev
```

In another terminal, start the monolith aggregator:

```bash
PAYMENT_SERVICE_URL=http://localhost:3001 pnpm --filter @modular-monolith/api start:dev
```

The aggregator API is available at `http://localhost:3000`.  
The payment service is available at `http://localhost:3001`.  
Swagger UI is exposed by both services at `/api/docs`.

### 4. Run with Docker Compose

```bash
docker-compose up --build
```

This starts the aggregator, the payment microservice, and both Postgres instances.

## Demo API Flow

1. Create a customer: `POST /api/v1/customers`
2. Create a brand: `POST /api/v1/brands`
3. Create a category: `POST /api/v1/categories`
4. Create a product: `POST /api/v1/products`
5. Create an order: `POST /api/v1/orders`
   - The order module validates the customer and product stock, reduces stock, calls the **remote payment service**, and fires a notification event.
6. Cancel an order: `POST /api/v1/orders/{id}/cancel`
   - Restores product stock and cancels the payment through the remote payment service.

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
