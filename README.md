# NestJS Microservices Boilerplate

基于 **NestJS 11 + TypeScript + pnpm Workspace** 的通用后端微服务模板，参考 `ZhongDeAspirePlatform` 的分层设计思想，采用 **RabbitMQ（跨服务事件总线）+ Redis（缓存/会话/分布式锁/限流）+ MongoDB（副本集）**。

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
│   ├── gateway/             # API 网关（反向代理 + 上下文透传，不直连 DB）
│   ├── identity-service/    # 身份与权限微服务（auth, user 多角色, role, policy, session, api-key, reset-password）
│   ├── audit-service/       # 审计日志微服务（消费 audit.recorded 事件）
│   ├── infra-service/       # 通用基础设施微服务（storage, mail, messaging）
│   └── demo-service/        # 示例业务微服务（活模板）
├── packages/
│   ├── common/              # 公共能力底座（IEventBus / 日志 / 上下文）
│   ├── contracts/           # 跨服务契约层（SERVICE_NAMES / EVENT_TOPICS / 事件 Payload / 响应契约）
│   └── utils/               # 基础工具库（traceId / url / mask 等）
├── src/                     # 核心身份域与通用模块（storage / mail / messaging / health / layered routes）
├── test/                    # Jest 单元测试
└── docker-compose.yml       # MongoDB 副本集 + Redis + RabbitMQ + JWKS Server
```

> **依赖红线**：`apps/*` → `packages/common` → `packages/contracts` → `packages/utils`（禁止反向引用）。

## 核心特性

- **多角色 RBAC**：用户支持多角色 `roles: string[]`，`PolicyRoleGuard` 采用 OR 语义，`PolicyAbilityGuard` 取多角色权限并集（`SUPER_ADMIN` 短路）。
- **去云厂商绑定的三个独立通用模块**：
  - `storage`（默认本地磁盘 `local`，可扩展 S3 兼容协议）
  - `mail`（默认日志 `log`，可扩展 SMTP / Handlebars / SES）
  - `messaging`（默认日志 `log`，可扩展 Pinpoint / 阿里云短信）
- **完整 4 层路由挂载**：`system`（含 `/system/health`）、`public`、`shared`、`admin`。
- **精简克制**：已移除原模板中的业务与冗余模块（`bible`、`version`、`hello`、`country`、`verification`、`setting`、`password-history`），并保证用户/认证/改密/重置密码主链路闭环。

## 快速开始

```powershell
# 1. 复制环境变量
cp .env.example .env

# 2. 启动基础依赖（MongoDB 副本集 / Redis / RabbitMQ / JWKS）
docker compose up -d

# 3. 安装依赖
pnpm install

# 4. 开发 / 校验 / 构建 / 测试
pnpm dev
pnpm typecheck
pnpm build
pnpm test
pnpm lint
```

- RabbitMQ 管理面板：`http://127.0.0.1:15672`（默认 `guest` / `guest`）

## 如何新增一个微服务

1. 在 `apps/` 下新建 `<name>-service/`，参考 `apps/demo-service`。
2. 在 `packages/contracts/src/index.ts` 注册服务名与事件 Topic。
3. 在 `apps/gateway/src/gateway.module.ts` 的 `GATEWAY_ROUTES` 添加路由规则。
4. 在 `.env.example` 增加对应 `<NAME>_SERVICE_URL`。
