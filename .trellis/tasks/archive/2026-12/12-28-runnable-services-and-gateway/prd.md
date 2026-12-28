# 补齐启动工厂、5服务入口、Gateway代理与通信/安全底座

> 父任务：`12-28-production-ready-microservices` | **Stage 1（覆盖维度 1 / 2 / 3 / 4）**

## 目标

让 `apps/` 下的 5 个微服务成为**真正可独立启动、自带优雅停机与分离健康探针、经 Gateway 统一代理鉴权、通过 `x-internal-key` 防伪造、支持 `ServiceClient` 与 RabbitMQ（含 DLX 重试约定）**的可运行底座。

## 验收标准

- [ ] `packages/common` 提供：`bootstrapMicroservice()`（含 `enableShutdownHooks()`）、`TraceIdMiddleware`、`GlobalHttpExceptionFilter`（生产错误脱敏）、`InternalKeyGuard`、`ServiceClient`、`RabbitMqEventBusService`（含 DLX 死信/重试约定与无 MQ 优雅降级）。
- [ ] `apps/{gateway,identity-service,audit-service,infra-service,demo-service}/src/main.ts` 均基于 `bootstrapMicroservice()` 启动（端口 `7002~7006`）。
- [ ] `apps/gateway` 实现真实 HTTP 反向代理（剥离 `/api/<service>` 前缀）、白名单放行、JWT 校验与 `x-trace-id` / `x-user-id` / `x-user-roles` / `x-custom-lang` / `x-internal-key` 注入。
- [ ] 健康探针区分 `/health/live`（进程存活）与 `/health/ready`（依赖就绪）。
- [ ] 根 `package.json` 增加 `dev:gateway`、`dev:identity`、`dev:audit`、`dev:infra`、`dev:demo` 脚本。
- [ ] 单元测试覆盖：Gateway 路由/鉴权/透传、`InternalKeyGuard`、`GlobalHttpExceptionFilter` 脱敏、`ServiceClient` 透传、EventBus 双模与 DLX 命名。
