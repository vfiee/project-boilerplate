# 生产化收口设计（8 大维度对齐版）

## 1. 端口与服务发现矩阵

| 服务 | 默认端口变量 | 默认端口 | Gateway 前缀 | 校验 DB? |
|---|---|---|---|---|
| `gateway` | `GATEWAY_PORT` | `7002` | 对外唯一入口 | 否 |
| `identity-service` | `IDENTITY_SERVICE_PORT` | `7003` | `/api/identity` | 是 |
| `audit-service` | `AUDIT_SERVICE_PORT` | `7004` | `/api/audit` | 是 |
| `infra-service` | `INFRA_SERVICE_PORT` | `7005` | `/api/infra` | 否 |
| `demo-service` | `DEMO_SERVICE_PORT` | `7006` | `/api/demo` | 否 |

## 2. `packages/common` 统一能力中台（对齐 `ServiceDefaults`）

- `bootstrap.ts`：`bootstrapMicroservice(Module, { serviceName, port, enableShutdownHooks: true, ... })`
  - 自动挂载：优雅停机、`TraceIdMiddleware`、生产错误脱敏 `GlobalExceptionFilter`、全局 `ValidationPipe`、`/health/live` & `/health/ready`。
- `event-bus.ts`：`IEventBus` + `LogEventBusService` + `RabbitMqEventBusService` + `createDeadLetterQueueName(queue)` / 重试策略常量。
- `service-client.ts`：`ServiceClient` 轻量 HTTP 客户端（基于 `fetch` / `AbortSignal.timeout`），自动透传 `x-trace-id`、`x-user-id`、`x-user-roles`、`x-custom-lang`、`x-internal-key`。
- `internal-key.guard.ts`：`InternalKeyGuard`（未配置 `INTERNAL_API_KEY` 时本地开发放行，配置后严格校验 `x-internal-key` 防绕过网关伪造身份头）。
- `exception-filter.ts`：`GlobalHttpExceptionFilter`（`NODE_ENV=production` 自动脱敏堆栈、内部地址与原始 DB 错误）。
- `distributed-lock.ts`：`IDistributedLock` + `InMemoryDistributedLock` + Redis 原子 `SET NX PX` / Lua 释放契约。
- `idempotency.ts`：`IIdempotencyStore` + `InMemoryIdempotencyStore` + `executeOnce(key, ttlMs, fn)`。
- `utils.ts`：`generateTraceId`、`normalizeBaseUrl`、`maskSecret`、`ensureArray`。

## 3. Gateway 请求流转与信任边界

```
外部请求
  │
  ▼
TraceIdMiddleware（生成或透传 x-trace-id）
  │
  ▼
GatewayAuthMiddleware（匹配 GATEWAY_ROUTES；非白名单校验 Bearer JWT，解析 user/roles）
  │ 注入: x-trace-id, x-user-id, x-user-roles, x-custom-lang, x-internal-key
  ▼
HttpProxyMiddleware（剥离 /api/<service>，按服务基址转发）
  │
  ▼
下游微服务（InternalKeyGuard 校验网关来源，响应统一带 x-trace-id）
```

## 4. 双模基础设施驱动

| 能力 | 本地默认（零外部依赖） | 生产/联调驱动 |
|---|---|---|
| `IEventBus` | `LogEventBusService` | `RabbitMqEventBusService`（`RABBITMQ_URL`） |
| `IStorageProvider` | `LocalStorageProvider` | `S3StorageProvider`（`STORAGE_DRIVER=s3`） |
| `IMailProvider` | `LogMailProvider` | `SmtpMailProvider`（`MAIL_PROVIDER=smtp`） |
| `IMessagingProvider` | `LogMessagingProvider` | 预留扩展点（Pinpoint / 阿里云短信） |

## 5. 容器化策略

- 根级参数化多阶段 `Dockerfile`：`ARG SERVICE=gateway`，复用同一套 pnpm install 缓存层。
- `docker-compose.yml`：默认 `up -d` 启动 MongoDB 副本集 + Redis + RabbitMQ + JWKS；`--profile apps up -d` 额外拉起全部 5 个微服务。
- 一键构建脚本：`scripts/build-docker.ps1` 与 `scripts/build-docker.sh`。

## 6. 明确不做的边界（防过度设计）

- 不内置 Saga / 2PC / Outbox 表。
- 不内置 K8s Helm / Terraform / Jenkinsfile。
- 不强绑定某一家 APM / Prometheus / 云短信 / 云存储 SDK。
