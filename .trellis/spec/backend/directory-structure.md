# 后端目录与分层规范

## 单向依赖红线

```text
apps/*  ──►  packages/common  ──►  packages/contracts
```

- `apps/gateway`（`7002`）：唯一对外入口，不直连 DB，不包含业务逻辑。
- `apps/identity-service`（`7003`）：认证、多角色用户（`roles: string[]`）、角色、策略、会话、API Key、重置密码。
- `apps/audit-service`（`7004`）：审计日志事件消费与查询。
- `apps/infra-service`（`7005`）：通用基础设施（`storage` / `mail` / `messaging`）。
- `apps/demo-service`（`7006`）：新业务微服务活模板（可用 `pnpm gen:service <name> [port]` 复制）。
- `packages/common`：统一底座（`bootstrapMicroservice`、`EventBus`、`ServiceClient`、`InternalKeyGuard`、`GlobalHttpExceptionFilter`、`distributed-lock`、`idempotency`、`env`、`utils`）。
- `packages/contracts`：跨服务契约（`SERVICE_NAMES`、`EVENT_TOPICS`、`CONTEXT_HEADERS`、事件 Payload、响应结构）。
