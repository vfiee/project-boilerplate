# 微服务模板生产化收口（8 大维度全景矩阵）

## 目标

将当前已完成骨架拆分的 pnpm Workspace 微服务模板（`apps/*` + `packages/{common,contracts}`）收口为**「95 分生产级 NestJS 微服务通用模板，同时绝不过度设计」**。

## 8 大维度范围与边界

| 维度 | 纳入交付（Must Have） | 明确不做（Out of Scope） |
|---|---|---|
| **1. 运行时与架构** | 5 服务独立 `main.ts`（`7002~7006`）、`bootstrapMicroservice()` 统一启动工厂、清理旧 `src/modules/{aws,email,sms}` | — |
| **2. 通信与一致性** | `RabbitMqEventBusService`（无 MQ 优雅降级）、消费端重试 + DLX 死信约定、`ServiceClient`（同步 HTTP 透传 + 超时）、`RedisDistributedLock` + `IdempotencyHelper` | Saga 引擎 / 2PC / Outbox 表 |
| **3. 安全与信任边界** | Gateway 统一 JWT 校验与白名单、下游 `x-internal-key` 防伪造守卫、生产环境错误脱敏、敏感字段日志脱敏 | — |
| **4. 可观测性** | 全链路 `x-trace-id` 贯穿（HTTP → `ServiceClient` → `IEventEnvelope` → 日志）、`/health/live` & `/health/ready` 分离探针 | 强绑某一家 APM / Prometheus 栈 |
| **5. 配置与驱动** | `S3StorageProvider`（兼容 MinIO/OSS/R2/S3）、`SmtpMailProvider`（Nodemailer + Handlebars）、按服务精简的 Env 校验、单一 `.env.example` | 强绑单一云厂商 SMS/对象存储 |
| **6. 测试与门禁** | **Vitest** 单元测试（**100% 覆盖率门禁**：lines/functions/branches/statements）与 E2E 测试（Gateway + Demo）、契约兼容性测试、GitHub Actions 全门禁（`typecheck`/`lint`/`test:cov`/`test:e2e`/`build`）、Pre-commit 检查 | — |
| **7. 容器与生命周期** | `enableShutdownHooks()` 优雅停机、参数化多阶段 `Dockerfile`（`--build-arg SERVICE=<name>`）、`build-docker.ps1`/`.sh`、`docker-compose` `--profile apps` | K8s Helm / Terraform / Jenkinsfile |
| **8. 开发者体验与治理** | `pnpm gen:service <name>` 脚手架脚本、幂等数据库索引/迁移模板、填充 `.trellis/spec/backend/`（联动 `00-bootstrap-guidelines`）、统一 API 文档入口说明 | — |

## 子任务规划

| 阶段 | 目录 | 覆盖维度 | 依赖 |
|---|---|---|---|
| **Stage 1** | `12-28-runnable-services-and-gateway` | 维度 1 / 2 / 3 / 4（启动工厂、5 服务入口、Gateway 代理与鉴权、`x-internal-key`、`ServiceClient`、RabbitMQ + DLX、TraceId & 探针） | 优先执行 |
| **Stage 2** | `12-28-real-providers-and-cleanup` | 维度 1 / 2 / 3 / 5（S3/SMTP 驱动、彻底清理旧 `aws`/`email`/`sms`、错误脱敏、按服务 Env 校验、分布式锁 & 幂等） | Stage 1 后执行 |
| **Stage 3** | `12-28-e2e-ci-and-specs` | 维度 6 / 7 / 8（E2E & 契约测试、CI 全门禁、参数化 Dockerfile & Compose profile、脚本生成器、迁移模板、后端 Spec） | Stage 2 后执行 |

## 跨子任务验收标准

- [ ] 5 个微服务均通过 `bootstrapMicroservice()` 启动并监听独立端口（`7002~7006`），默认开启优雅停机。
- [ ] Gateway 真实代理 + 白名单 JWT + 上下文头注入 + 下游 `x-internal-key` 校验闭环打通。
- [ ] `IEventBus` 支持 RabbitMQ / Log 双模切换，包含 DLX 死信/重试约定；`ServiceClient` 自动透传全链路头。
- [ ] `src/modules/{aws,email,sms}` 与 AWS Health 指标彻底清空，S3 / SMTP 真实驱动就位。
- [ ] 参数化 `Dockerfile` + `docker-compose --profile apps` + `build-docker.ps1`/`.sh` 就位。
- [ ] `pnpm typecheck`、`pnpm build`、`pnpm test`、`pnpm test:e2e` 全部通过。
