# 实施细化清单 — 改造为 pnpm Workspace 微服务架构

> 任务目录：`.trellis/tasks/12-28-microservices-architecture`
> 架构风格：Gateway + 独立领域微服务 + 公共底座 + 跨服务契约严格单向分层
> 前置条件：Stage 1 ~ 3 已全部完成并通过 `pnpm typecheck` / `pnpm lint` / `pnpm test` / `pnpm build`。

## 1. 建立 pnpm Workspace 根结构

- [ ] 更新 `pnpm-workspace.yaml`：
  ```yaml
  packages:
    - "apps/*"
    - "packages/*"
  ```
- [ ] 创建根 `tsconfig.base.json`（统一 TS 编译器选项与 workspace path alias）。
- [ ] 更新根 `package.json`：统一编排命令 `pnpm -r build`、`pnpm dev`、`pnpm typecheck`、`pnpm lint`、`pnpm test`。

## 2. 抽取共享包（严格单向依赖：`common` → `contracts` → `utils`）

- [ ] `packages/utils`（对应 `BCL`）：
  - 迁移纯工具函数（日期、字符串、加解密、通用 helper），零 Nest/业务依赖。
- [ ] `packages/contracts`（对应 `Contracts` + `ShareEntityModels`）：
  - `SERVICE_NAMES`（`GATEWAY`、`IDENTITY`、`AUDIT`、`INFRA`、`DEMO`）
  - `EVENT_TOPICS`（`user.created`、`user.updated`、`audit.recorded`、`mail.send`、`messaging.send`）
  - 事件 Payload 接口、通用响应结构、分页契约、多角色枚举（`ENUM_POLICY_ROLE_TYPE`）。
- [ ] `packages/common`（对应 `ServiceDefaults`）：
  - Database（Mongoose 基础 Repository/Entity/Decorators）
  - Redis（缓存 + 分布式锁）
  - RabbitMQ EventBus（`IEventBus` 抽象 + `RabbitMqEventBusModule` + `@nestjs/microservices` 封装）
  - Logger（Pino）、i18n、Exception Filters、Pagination、Swagger Helper、JWT/Policy Guards、Health (Terminus)
  - 上下文中间件（透传 `x-trace-id`、`x-user-id`、`x-user-roles`、`x-custom-lang`）

## 3. 拆分 5 个独立微服务（`apps/*`）

- [ ] `apps/identity-service`：
  - 迁入 `auth`、`user`（多角色 `roles[]`）、`role`、`policy`、`session`、`api-key`、`reset-password`。
  - 业务操作完成后通过 `IEventBus` 发布 `user.created` / `audit.recorded` / `mail.send` / `messaging.send` 事件。
- [ ] `apps/audit-service`：
  - 迁入 `activity`（重命名或保留审计语义），通过 RabbitMQ 独立队列订阅 `audit.recorded` 异步入库，并提供查询接口。
- [ ] `apps/infra-service`：
  - 迁入三个独立模块：`storage`、`mail`、`messaging`。
  - 通过 RabbitMQ 独立队列订阅 `mail.send`、`messaging.send`、`user.created`（如欢迎邮件）。
  - 提供内部/管理端文件上传 HTTP 接口。
- [ ] `apps/demo-service`（活模板）：
  - 最小可运行微服务示例：接入 `packages/common` + `packages/contracts` + Health + 一个示例 Controller + 一个事件发布/订阅示例。
- [ ] `apps/gateway`：
  - 不直连数据库、不含业务逻辑。
  - 实现 HTTP 反向代理路由表（转发 `/api/identity/*`、`/api/audit/*`、`/api/infra/*`、`/api/demo/*`）。
  - 入口统一 JWT ES512 鉴权（白名单放行登录/重置密码/健康检查）+ Redis 限流。
  - 鉴权通过后注入 `x-user-id`、`x-user-roles`、`x-trace-id`、`x-custom-lang` 转发下游。

## 4. 基础设施编排、CI 与文档

- [ ] 更新 `docker-compose.yml`：保留 MongoDB 副本集 + Redis + JWKS Server，新增 **RabbitMQ**（`rabbitmq:3-management-alpine`，暴露 `5672` 与 `15672` 管理面板）。
- [ ] 更新 `.env.example`（补充 `RABBITMQ_URL`、`GATEWAY_PORT`、各服务端口与基址配置）。
- [ ] 更新 `.github/workflows/linter.yml`、`test.yml`、`README.md`（补充完整微服务拓扑图、本地启动命令、如何新增第 6 个微服务步骤）。
- [ ] 清理迁移完毕后遗留的单体 `src/` 旧目录。

## 验证命令

```powershell
pnpm install
pnpm typecheck
pnpm build
pnpm lint
pnpm test
```

## 回滚点

- 每个服务/包按独立 commit 提交，确保可按阶段验证与回滚。
