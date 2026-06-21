# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# Payment Microservice - Production Dockerfile
# -----------------------------------------------------------------------------

FROM node:20-alpine AS base
RUN corepack enable
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack prepare pnpm@9.0.0 --activate

FROM base AS pruner
WORKDIR /repo
COPY . .
RUN pnpm dlx turbo prune --scope=@modular-monolith/payment-service --docker

FROM base AS deps
WORKDIR /repo
COPY --from=pruner /repo/out/json/ .
COPY --from=pruner /repo/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

FROM base AS build
WORKDIR /repo
COPY --from=pruner /repo/out/full/ .
COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/payment-service/node_modules ./apps/payment-service/node_modules
RUN pnpm --filter @modular-monolith/payment-service db:generate
RUN pnpm turbo run build --filter=@modular-monolith/payment-service...

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /repo/apps/payment-service/dist ./dist
COPY --from=build /repo/apps/payment-service/package.json ./package.json
COPY --from=build /repo/node_modules ./node_modules
EXPOSE 3001
CMD ["node", "dist/main.js"]
