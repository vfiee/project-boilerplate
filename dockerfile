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
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# Stage 2: Build application
FROM deps AS builder
COPY . .
RUN pnpm build

# Stage 3: Minimal production runtime
FROM node:22-alpine AS runner
ARG SERVICE=gateway
ENV NODE_ENV=production \
    SERVICE=${SERVICE} \
    PORT=7002

WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY packages/common/package.json ./packages/common/package.json
COPY packages/contracts/package.json ./packages/contracts/package.json
COPY apps/gateway/package.json ./apps/gateway/package.json
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --prod --frozen-lockfile --ignore-scripts && \
    pnpm store prune && \
    rm -rf /root/.local/share/pnpm

COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/src/templates ./src/templates
COPY --from=builder --chown=node:node /app/src/languages ./src/languages

USER node
EXPOSE 7002

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- "http://127.0.0.1:${PORT}/health/live" || exit 1

CMD ["node", "dist/main.js"]
