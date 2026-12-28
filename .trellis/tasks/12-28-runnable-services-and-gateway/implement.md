# 实施清单 — Stage 1（启动工厂、5服务入口、Gateway代理与通信/安全底座）

- [ ] **`packages/common` 底座新增**：
  - `src/bootstrap.ts`：`bootstrapMicroservice()`（自动启用优雅停机 `enableShutdownHooks()`、全局 `ValidationPipe`、`TraceIdMiddleware`、`GlobalHttpExceptionFilter`）
  - `src/exception-filter.ts`：`GlobalHttpExceptionFilter`（`NODE_ENV=production` 自动脱敏堆栈、内部地址、原始 DB 报错）
  - `src/internal-key.guard.ts`：`InternalKeyGuard`（配置 `INTERNAL_API_KEY` 后严格校验 `x-internal-key`）
  - `src/service-client.ts`：`ServiceClient`（基于 `fetch` + `AbortSignal.timeout`，自动透传全链路头）
  - `src/event-bus.ts`：补齐 `RabbitMqEventBusService`、DLX 死信队列命名 `getDeadLetterQueueName()` 与重试常量 `DEFAULT_RETRY_LIMIT`、`EventBusModule.forRoot()` 双模切换
- [ ] **`packages/contracts` 契约补充**：
  - `CONTEXT_HEADERS` 增加 `INTERNAL_KEY: "x-internal-key"`
- [ ] **5 个微服务 `src/main.ts`（统一调用 `bootstrapMicroservice()`）**：
  - `apps/gateway/src/main.ts`（`7002`）
  - `apps/identity-service/src/main.ts`（`7003`）
  - `apps/audit-service/src/main.ts`（`7004`）
  - `apps/infra-service/src/main.ts`（`7005`）
  - `apps/demo-service/src/main.ts`（`7006`）
- [ ] **`apps/gateway` 增强**：
  - 真实 HTTP 反向代理中间件（剥离 `/api/<service>` 前缀）
  - 白名单 JWT 校验中间件与全链路上下文头注入
  - 分离 `/health/live` 与 `/health/ready`
- [ ] 更新根 `package.json` 增加 `dev:gateway` / `dev:identity` / `dev:audit` / `dev:infra` / `dev:demo`。
- [ ] 新增单元测试验证上述所有组件。

## 验证命令

```powershell
pnpm typecheck
pnpm build
pnpm test
```
