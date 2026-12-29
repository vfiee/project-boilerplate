# NestJS Microservices Boilerplate

基于 **NestJS 12 + `@nestjs/platform-node`（直跑 `node:http`）+ TypeScript + pnpm Workspace** 的通用后端微服务模板，采用清晰的单向分层设计，集成 **RabbitMQ（跨服务事件总线）+ Redis（缓存/会话/分布式锁/限流）+ MongoDB（副本集）**。

## 架构总览

```text
                        外部请求
                           │
                     ┌─────▼─────┐
                     │  gateway  │  唯一入口 / 反向代理 / 统一 JWT 鉴权 / 限流
                     └─────┬─────┘
        ┌──────────────────┼──────────────────┬──────────────────┐
  ┌─────▼──────────┐ ┌─────▼─────────┐ ┌─────▼─────────┐ ┌─────▼────────┐
  │identity-service│ │ audit-service │ │ infra-service │ │ demo-service │
  └─────┬──────────┘ └─────▲─────────┘ └─────▲─────────┘ └─────┬────────┘
        │                  │                 │                 │
        └──────────► RabbitMQ 事件总线（IEventBus） ◄───────────┘
                           │
              MongoDB（副本集） / Redis（缓存 & 锁）
```

### 目录结构

```text
nestjs-boilerplate/
├── apps/
│   ├── gateway/             # API 网关（反向代理 / JWT 验签 / 安全头 / Prometheus /metrics，不直连 DB）
│   ├── identity-service/    # 身份与权限微服务（auth, user 多角色, role, policy, session, api-key, reset-password, database）
│   ├── audit-service/       # 审计日志微服务（消费 audit.recorded 事件，有界缓存 + InternalKeyGuard）
│   ├── infra-service/       # 通用基础设施微服务（storage, mail, messaging, Handlebars 模板）
│   └── demo-service/        # 示例业务微服务（活模板）
├── packages/
│   ├── common/              # 公共能力底座（bootstrap / event-bus / metrics / lock / idempotency / service-client / utils）
│   └── contracts/           # 跨服务契约层（SERVICE_NAMES / EVENT_TOPICS / 枚举 / DTO 契约）
├── test/                    # Vitest 单元测试（核心模块 100% 覆盖率）与 E2E 测试
└── docker-compose.yml       # MongoDB 副本集 + Redis + RabbitMQ + JWKS Server
```

> **依赖红线**：`apps/*` → `packages/*` → `packages/contracts`（禁止反向引用或 `apps/A` 直接引入 `apps/B`）。完整目录与命名规范见 [`.trellis/spec/backend/directory-structure.md`](./.trellis/spec/backend/directory-structure.md)。

## 核心特性

- **多角色 RBAC**：用户支持多角色 `roles: string[]`，`PolicyRoleGuard` 采用 OR 语义，`PolicyAbilityGuard` 取多角色权限并集（`SUPER_ADMIN` 短路）。
- **去云厂商绑定的三个独立通用模块**：
  - `storage`（默认本地磁盘 `local`，可扩展 S3 兼容协议）
  - `mail`（默认日志 `log`，可扩展 SMTP / Handlebars / SES）
  - `messaging`（默认日志 `log`，可扩展 Pinpoint / 阿里云短信）
- **完整 4 层路由挂载**：`system`（含 `/system/health`）、`public`、`shared`、`admin`。
- **精简克制**：已移除原模板中的业务与冗余模块（`bible`、`version`、`hello`、`country`、`verification`、`setting`、`password-history`），并保证用户/认证/改密/重置密码主链路闭环。

## 端口与服务表

| 服务 | 默认端口 | 健康检查 |
| --- | --- | --- |
| `gateway` | `7002` | `GET /health/live` & `/health/ready` & `/metrics` |
| `identity-service` | `7003` | `GET /system/health/live` & `/system/health/ready` |
| `audit-service` | `7004` | `GET /audit/health` |
| `infra-service` | `7005` | `GET /infra/health` |
| `demo-service` | `7006` | `GET /demo/health` |

## 快速开始

```powershell
# 1. 复制环境变量（.env 已被 Git 忽略）并生成本地 JWT 密钥对
cp .env.example .env
pnpm generate:keys

# 2. 启动基础依赖（MongoDB 副本集 / Redis / RabbitMQ / JWKS，无额外 mongo-init 容器）
docker compose up -d

# 3. 安装依赖
pnpm install

# 4. 启动全部 5 个微服务（或使用 dev:gateway / dev:identity 等单独启动）
pnpm dev:all

# 5. Vite+ 格式化/校验 / 类型检查 / Vitest（100% 覆盖率门禁）/ E2E / 构建
pnpm check
pnpm typecheck
pnpm test:cov
pnpm test:e2e
pnpm build
```

- RabbitMQ 管理面板：`http://127.0.0.1:15672`（默认 `guest` / `guest`）

## 如何新增一个微服务

1. 在 `apps/` 下新建 `<name>-service/`，参考 `apps/demo-service`。
2. 在 `packages/contracts/src/index.ts` 注册服务名与事件 Topic。
3. 在 `apps/gateway/src/gateway.module.ts` 的 `GATEWAY_ROUTES` 添加路由规则。
4. 在 `.env.example` 增加对应 `<NAME>_SERVICE_URL`。

## 生产关键配置

- **网关 JWT 验签**：设置 `GATEWAY_JWT_SECRET`（HS256 等对称密钥）或 `GATEWAY_JWT_PUBLIC_KEY_PATH`（RS256 公钥路径）即可启用 `gateway` 默认验签并透传 `x-user-id` / `x-user-roles` / `x-internal-key`。
- **RabbitMQ 传输层**：使用 `createAmqpEventTransport(channel)` 接入真实 AMQP channel，自动声明持久化队列、DLQ 与 `x-max-retries` 重试头。
- **通用基础设施变量**：`STORAGE_DRIVER`（`local` | `s3`）及 `STORAGE_S3_*`、`MAIL_PROVIDER`（`log` | `smtp`）及 `MAIL_SMTP_*`、`MESSAGING_PROVIDER`。
- **Prometheus 指标**：网关内置 `GET /metrics`（输出 `process_uptime_seconds`、内存指标与 `http_requests_total`）。
- **Docker 多服务构建**：
  ```bash
  docker build --build-arg SERVICE=identity-service --build-arg PORT=7003 --build-arg HEALTH_PATH=/system/health/live -t identity-service .
  ```
  容器启动时通过 `dist-svc/runtime-paths.js` 自动解析 `@boilerplate/*`、`@app/*` 与 `src/*` 路径别名，无需在生产镜像安装开发依赖。

## 代码规范与 CI/CD

- **Vite+ 一体化工具链**：根目录 [vite.config.ts](./vite.config.ts) 统一管理 `fmt`（Oxfmt）、`lint`（Oxlint）与 `staged`（`vp check --fix`）。
  - 格式化：`pnpm fmt` / 仅校验：`pnpm fmt:check`
  - 静态检查：`pnpm lint` / 自动修复：`pnpm lint:fix`
  - 一键全量检查：`pnpm check`（含格式化与 Lint）
- **跨编辑器/跨平台一致性**：通过 `.editorconfig` + `.gitattributes`（强制 LF）+ `.vscode/settings.json` / `.vscode/extensions.json`（推荐 `oxc.oxc-vscode`、`editorconfig.editorconfig`、`vitest.explorer`）保证不同编辑器与操作系统下格式完全一致。
- **GitHub Actions**：
  - [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)：每次分支 `push` 与 `pull_request` 自动执行 `pnpm check`、`pnpm typecheck`、`pnpm test:cov`（100% 覆盖率）、`pnpm test:e2e` 与 `pnpm build`。
  - [`.github/workflows/docker-release.yml`](./.github/workflows/docker-release.yml)：每次推送 `v*` tag 自动并行构建 5 个微服务镜像（带各自 `SERVICE` / `PORT` / `HEALTH_PATH`），推送到 GHCR 并发布 GitHub Release（附带 `images-manifest.json` 产物）。
