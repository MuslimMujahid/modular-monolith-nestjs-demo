# syntax=docker/dockerfile:1

# -----------------------------------------------------------------------------
# Modular Monolith NestJS Demo - Production Dockerfile
# -----------------------------------------------------------------------------
# Uses multi-stage build with `turbo prune` to keep the final image small.
# Only the api app is included; all modules live inside apps/api/src/modules.
# -----------------------------------------------------------------------------

FROM node:20-alpine AS base
RUN corepack enable
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack prepare pnpm@9.0.0 --activate

# -----------------------------------------------------------------------------
# Stage 1: Prune the monorepo to only what the api app needs
# -----------------------------------------------------------------------------
FROM base AS pruner
WORKDIR /repo
COPY . .
RUN pnpm dlx turbo prune --scope=@modular-monolith/api --docker

# -----------------------------------------------------------------------------
# Stage 2: Install dependencies from the pruned lockfile
# -----------------------------------------------------------------------------
FROM base AS deps
WORKDIR /repo
COPY --from=pruner /repo/out/json/ .
COPY --from=pruner /repo/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# -----------------------------------------------------------------------------
# Stage 3: Build the pruned source
# -----------------------------------------------------------------------------
FROM base AS build
WORKDIR /repo
COPY --from=pruner /repo/out/full/ .
COPY --from=deps /repo/node_modules ./node_modules
COPY --from=deps /repo/apps/api/node_modules ./apps/api/node_modules
# Generate Prisma client before building.
RUN pnpm --filter @modular-monolith/api db:generate
RUN pnpm turbo run build --filter=@modular-monolith/api...

# -----------------------------------------------------------------------------
# Stage 4: Runtime image
# -----------------------------------------------------------------------------
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
# Only copy compiled output and required dependencies.
COPY --from=build /repo/apps/api/dist ./dist
COPY --from=build /repo/apps/api/package.json ./package.json
COPY --from=build /repo/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/main.js"]
