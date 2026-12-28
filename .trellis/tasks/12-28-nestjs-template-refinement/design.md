# 通用 NestJS 微服务模板重构设计（design.md）

> 参考架构：`D:\code\zhongdeaspireplatform`（Gateway + 独立领域微服务 + `ServiceDefaults` + `Contracts` + `BCL`）

## 1. 目标 Monorepo 拓扑（pnpm Workspace）

```
nestjs-boilerplate/
├── apps/
│   ├── gateway/             # API 网关（反向代理 + 统一 JWT ES512 鉴权 + 限流 + Header 透传，不直连 DB）
│   ├── identity-service/    # 身份与权限微服务（auth, user 多角色, role, policy, session, api-key, reset-password）
│   ├── audit-service/       # 审计日志微服务（RabbitMQ 订阅审计事件异步入库 + 查询接口）
│   ├── infra-service/       # 通用基础设施微服务（storage, mail, messaging 三个独立模块）
│   └── demo-service/        # 示例业务微服务（活模板）
└── packages/
    ├── common/              # 公共能力底座（Database/Redis/RabbitMQ IEventBus/Logger/i18n/Guards/Health）
    ├── contracts/           # 跨服务契约层（SERVICE_NAMES / EVENT_TOPICS / DTO / 多角色枚举）
    └── utils/               # 基础工具库（加解密/日期/字符串/校验辅助）
```

**单向依赖红线**：`apps/*` → `packages/common` → `packages/contracts` → `packages/utils`。

## 2. 三个通用基础设施模块边界（位于 `apps/infra-service`）

| 模块 | 替换对象 | 核心接口 | 默认本地驱动 | 可选云厂商扩展 |
|---|---|---|---|---|
| `storage` | `aws` (S3) | `IStorageProvider` / `StorageService` | Local Disk（开发环境即用） | S3 兼容（MinIO / OSS / R2 / AWS S3） |
| `mail` | `email` + `aws` (SES) | `IMailProvider` / `MailService` | SMTP / Nodemailer + Handlebars | AWS SES 等 |
| `messaging` | `sms` + `aws` (Pinpoint) | `IMessagingProvider` / `MessagingService` | Console/Log Mock（不阻塞开发） | AWS Pinpoint / 阿里云短信等 |

## 3. 服务间通信设计

- **RabbitMQ（跨服务事件总线）**：`IEventBus` 抽象，多服务独立 Queue 订阅同一事件（如 `user.created`、`audit.recorded`）。
- **Redis**：缓存、会话、分布式锁、网关限流。
- **HTTP**：Gateway 反向代理转发 + 同步服务间调用。

## 4. 移除清单

- 模块：`hello`、`country`、`verification`、`setting`、`password-history`
- 重命名/迁移后删除旧目录：`aws`、`sms`、`email`
- 遗留文件：`scripts/start-cluster.sh`、`scripts/monitor-cluster.sh`、`MONGO.README.md`
- 残留标识：`src/main.ts` 中的 `A11Y-QSL-Main`

## 5. 测试与工程化

- 根目录 `package.json` 统一脚本：`dev`、`build`、`typecheck`、`lint`、`test`、`test:e2e`
- `docker-compose.yml`：MongoDB 副本集 + Redis + RabbitMQ + JWKS Server
- 同步更新 `.github/workflows/*.yml`、`README.md`、`.env.example` 与 `AppEnvDto`
