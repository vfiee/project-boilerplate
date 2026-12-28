# 改造为 pnpm Workspace 微服务架构

> 父任务：`12-28-nestjs-template-refinement`
> 参考架构：`D:\code\zhongdeaspireplatform`（Gateway + 独立领域微服务 + `ServiceDefaults` + `Contracts` + `BCL` 严格单向分层）

## 架构目标

将当前单体 NestJS 工程重构为 **pnpm Workspace Monorepo 微服务架构**，采用 **RabbitMQ（跨服务事件总线）+ Redis（缓存/会话/分布式锁/限流）+ HTTP（网关代理与同步服务间调用）**。

## 目录与依赖拓扑

```
nestjs-boilerplate/
├── apps/
│   ├── gateway/             # API 网关（反向代理 + 统一 JWT ES512 鉴权 + 限流 + Header 透传）
│   ├── identity-service/    # 身份与权限微服务（auth, user 多角色, role, policy, session, api-key, reset-password）
│   ├── audit-service/       # 审计日志微服务（订阅 RabbitMQ 审计事件异步入库 + 查询接口）
│   ├── infra-service/       # 通用基础设施微服务（storage, mail, messaging 三个独立模块）
│   └── demo-service/        # 示例业务微服务（活模板，新业务照抄）
├── packages/
│   ├── common/              # 公共能力底座（对应 ServiceDefaults）
│   ├── contracts/           # 跨服务契约层（对应 Contracts / ShareEntityModels）
│   └── utils/               # 基础工具库（对应 BCL）
├── pnpm-workspace.yaml
├── docker-compose.yml       # MongoDB 副本集 + Redis + RabbitMQ + JWKS Server
└── package.json             # 统一编排 scripts（dev/build/typecheck/lint/test）
```

**依赖红线（禁止反向引用）**：
```
apps/*  ──►  packages/common  ──►  packages/contracts  ──►  packages/utils
```
`packages/*` 严禁依赖任何 `apps/*`；`apps/gateway` 不直连 MongoDB，不放置业务逻辑。

## 通信与基础设施职责

1. **RabbitMQ（事件总线）**：
   - 在 `packages/common` 抽象 `IEventBus` 接口，底层基于 `@nestjs/microservices`（AMQP / RabbitMQ）。
   - 在 `packages/contracts` 统一定义 `SERVICE_NAMES`、`EVENT_TOPICS` 与事件 Payload 类型（如 `user.created`、`audit.recorded`、`mail.send`、`messaging.send`）。
   - `audit-service` 与 `infra-service` 分别通过独立队列订阅事件，互不耦合。
2. **Redis（缓存/会话/锁/限流）**：
   - 会话状态、缓存、分布式锁与网关限流统一复用 Redis。
3. **Gateway 入口鉴权与上下文透传**：
   - Gateway 统一校验 JWT（放行白名单路由如登录/注册/重置密码/健康检查）。
   - 校验通过后向下游透传 `x-user-id`、`x-user-roles`、`x-trace-id`、`x-custom-lang`。
4. **编排与本地开发**：
   - `docker-compose.yml` 增加 RabbitMQ（含 Management UI）服务。
   - 根 `package.json` 支持 `pnpm -r build`、`pnpm dev`（并行启动或按服务启动）、`pnpm typecheck`、`pnpm lint`、`pnpm test`。

## 验收标准

- [ ] `pnpm-workspace.yaml` 正确声明 `apps/*` 与 `packages/*`，`pnpm install` 无报错。
- [ ] `packages/contracts`、`packages/utils`、`packages/common` 与 5 个 `apps/*` 均遵循严格单向依赖。
- [ ] Gateway 不直连数据库、不包含业务逻辑，具备代理转发、JWT 鉴权、限流与上下文 Header 透传能力。
- [ ] RabbitMQ 事件发布/订阅通过 `IEventBus` 抽象与 `packages/contracts` 契约连通（`audit-service` / `infra-service` 独立消费）。
- [ ] `docker-compose.yml` 包含 MongoDB 副本集、Redis、RabbitMQ 与 JWKS Server。
- [ ] 根目录 `pnpm build` 与 `pnpm typecheck` 全部通过，且核心单元测试 / `/health` 测试通过。
