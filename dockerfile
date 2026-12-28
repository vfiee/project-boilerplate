# syntax=docker/dockerfile:1.7

ARG SERVICE=gateway

FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

# Stage 1: Install all dependencies for build
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/common/package.json ./packages/common/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/infra-core/package.json ./packages/infra-core/package.json
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# Stage 2: Build application and selected microservice entrypoint
FROM deps AS builder
ARG SERVICE=gateway
COPY . .
RUN pnpm build && \
    npx tsc --outDir /app/dist-svc --module commonjs --target es2022 --experimentalDecorators --emitDecoratorMetadata --esModuleInterop --skipLibCheck --moduleResolution node --baseUrl . "apps/${SERVICE}/src/main.ts"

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
COPY packages/common/package.json ./packages/common/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY packages/infra-core/package.json ./packages/infra-core/package.json
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --prod --frozen-lockfile --ignore-scripts && \
    pnpm store prune && \
    rm -rf /root/.local/share/pnpm

COPY --from=builder --chown=node:node /app/dist-svc ./dist-svc
COPY --from=builder --chown=node:node /app/scripts/runtime-paths.js ./dist-svc/runtime-paths.js
COPY --from=builder --chown=node:node /app/packages/infra-core/src/templates ./packages/infra-core/src/templates
COPY --from=builder --chown=node:node /app/apps/identity-service/src/languages ./apps/identity-service/src/languages

USER node
EXPOSE ${PORT}

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}${HEALTH_PATH}" || exit 1

CMD ["sh", "-c", "node -r ./dist-svc/runtime-paths.js dist-svc/apps/${SERVICE}/src/main.js"]
