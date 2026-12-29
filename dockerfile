# syntax=docker/dockerfile:1.7

ARG SERVICE=gateway

FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

# Stage 1: Install all dependencies for build
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/core/package.json ./packages/core/package.json
COPY packages/database/package.json ./packages/database/package.json
COPY packages/storage/package.json ./packages/storage/package.json
COPY packages/notify/package.json ./packages/notify/package.json
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# Stage 2: Build application and all workspace services/packages
FROM deps AS builder
ARG SERVICE=gateway
COPY . .
RUN npx tsc -p tsconfig.docker.json

# Stage 3: Minimal production runtime
FROM node:22-alpine AS runner
ARG SERVICE=gateway
ARG PORT=7002
ARG HEALTH_PATH=/health/live
ENV NODE_ENV=production \
    SERVICE=${SERVICE} \
    PORT=${PORT} \
    HEALTH_PATH=${HEALTH_PATH}

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/core/package.json ./packages/core/package.json
COPY packages/database/package.json ./packages/database/package.json
COPY packages/storage/package.json ./packages/storage/package.json
COPY packages/notify/package.json ./packages/notify/package.json
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --prod --frozen-lockfile --ignore-scripts

COPY --from=builder --chown=node:node /app/dist-svc ./dist-svc
COPY --from=builder --chown=node:node /app/scripts/runtime-paths.js ./dist-svc/runtime-paths.js
COPY --from=builder --chown=node:node /app/packages/notify/templates ./packages/notify/templates
COPY --from=builder --chown=node:node /app/apps/identity-service/src/languages ./apps/identity-service/src/languages

USER node
EXPOSE ${PORT}

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}${HEALTH_PATH}" || exit 1

CMD ["sh", "-c", "node -r ./dist-svc/runtime-paths.js dist-svc/apps/${SERVICE}/src/main.js"]
