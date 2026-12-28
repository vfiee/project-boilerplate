# 架构建议与避坑指南 — Stage 3（Vitest 100%、容器化最小化、CI 与治理）

## 设计核心

- **Vitest + `unplugin-swc`**：NestJS 强依赖 `emitDecoratorMetadata`，必须启用 `unplugin-swc`（Vite 默认 esbuild 不支持装饰器元数据），这是迁移 Jest → Vitest 最关键的一步。
- **100% 覆盖率门禁边界清晰**：对核心底座、契约、Providers、Guards、Gateway、Service 入口严格执行 `lines / functions / branches / statements` **全 100%**；排除纯类型声明、自动生成的 `metadata.ts` 与启动入口脚本，避免凑数测试。
- **Dockerfile 镜像最小化**：采用 3 阶段构建（`deps` → `builder` → `runner`）：
  - 基础镜像 `node:22-alpine`；
  - `runner` 阶段仅拷贝 `dist` + `pnpm install --prod --frozen-lockfile` 后的生产依赖；
  - 使用内置非 root 用户 `USER node` + 轻量 `HEALTHCHECK`；
  - 严控 `.dockerignore`（排除 `.git` / `test` / `.trellis` / `coverage` / `.env*`）。
- **GitHub Actions 缓存与并发**：启用 `pnpm` store cache 和 Docker Buildx `type=gha` 缓存，`linter` / `test` / `docker-build` 并行执行。

## 关键避坑清单

1. **Windows 路径兼容**：Vitest 配置与 E2E 测试中避免硬编码 `\`，统一使用 POSIX glob。
2. **多服务共用 Dockerfile 的产物路径**：`ARG SERVICE` 必须配合明确的入口路径（如 `dist/apps/${SERVICE}/main.js`），避免镜像启动找不到文件。
3. **`docker-compose.yml` 不要默认拉起所有服务导致开发卡顿**：保持 `docker compose up -d` 只起中间件（MongoDB 副本集 + Redis + RabbitMQ + JWKS），全栈联调用 `--profile apps`。

## 验证重点

- `pnpm test:cov` 实测 **4 项覆盖率指标全部 100%**
- `pnpm test:e2e`、`pnpm typecheck`、`pnpm build` 全绿
- Docker 构建与 GitHub Actions YAML 语法合法无误
