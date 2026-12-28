# 实施细化清单 — 补齐模板核心缺失模块与工程能力

> 任务目录：`.trellis/tasks/12-28-add-missing-template-modules`
> 前置条件：Stage 1 与 Stage 2 已完成。

## 1. 拆分并重构三个独立通用基础设施模块（去厂商绑定）

### A. `src/modules/storage`（承接原 `aws` 中 S3 上传/预签名逻辑）
- [ ] 定义通用接口 `IStorageProvider`（`upload`、`delete`、`getSignedUrl`、`exists`）。
- [ ] 实现两个可切换驱动（通过 `STORAGE_DRIVER=local|s3` 配置）：
  - `LocalStorageProvider`（默认，本地磁盘即用，零云凭证依赖）
  - `S3StorageProvider`（S3 兼容协议，兼容 MinIO / 阿里云 OSS / Cloudflare R2 / AWS S3）
- [ ] 提供 `StorageService`、`StorageModule`、`src/configs/storage.config.ts`。
- [ ] 替换 `src/modules/user` 中对 `AwsS3Entity` / `AwsS3Service` 的依赖为 `StorageFileEntity` / `StorageService`。

### B. `src/modules/mail`（整合原 `email` + 可选 SES）
- [ ] 定义通用接口 `IMailProvider`（`send`、`sendTemplate`）。
- [ ] 实现默认 `SmtpMailProvider`（基于现有 `@nestjs-modules/mailer` + `nodemailer` + Handlebars `src/templates`）。
- [ ] 保留可扩展点（可选 `SesMailProvider`），不再强绑 `AwsSESService`。
- [ ] 提供 `MailService`、`MailModule`、`src/configs/mail.config.ts`（并支持异步事件/队列发送）。

### C. `src/modules/messaging`（承接原 `sms` + 可选 Pinpoint）
- [ ] 定义通用接口 `IMessagingProvider`（`send`、`sendBatch`）。
- [ ] 实现默认 `LogMessagingProvider`（本地开发打印结构化日志，不阻塞主流程）。
- [ ] 保留可扩展点（可选云厂商短信 Provider，如原 Pinpoint 适配）。
- [ ] 提供 `MessagingService`、`MessagingModule`、`src/configs/messaging.config.ts`。

### D. 清理旧目录与配置
- [ ] 删除旧目录 `src/modules/aws/`、`src/modules/email/`、`src/modules/sms/`。
- [ ] 删除 `src/configs/aws.config.ts`、`src/configs/email.config.ts`，更新 `src/configs/index.ts`。

## 2. 路由分层与健康检查升级

- [ ] 替换 `src/modules/health/indicators/` 中 3 个 AWS 指标为通用指标：
  - MongoDB 连通性指标（Terminus `MongooseHealthIndicator`）
  - Redis 连通性指标
  - RabbitMQ / Storage 就绪指标（按需配置）
- [ ] 移除 `src/modules/health/dtos/response/health.aws.response.dto.ts`。
- [ ] 补齐路由分层模块并在 `src/router/router.module.ts` 全部注册：
  - `routes.system.module.ts`（`/system` → `HealthSystemController`）
  - `routes.public.module.ts`（`/public` → `ResetPasswordPublicController` 等）
  - `routes.shared.module.ts`（`/shared` → `SessionSharedController`、`ActivitySharedController`）
  - `routes.admin.module.ts`（`/admin` → `AuthAdminController`、`UserAdminController`、`RoleAdminController`、`ApiKeyAdminController`、`SessionAdminController`、`ActivityAdminController`）

## 3. 测试体系与工程脚本补齐

- [ ] 在 `package.json` 补充脚本：
  - `"typecheck": "tsc --noEmit"`
  - `"test": "jest --config test/jest.json"`
  - `"test:watch": "jest --config test/jest.json --watch"`
  - `"test:cov": "jest --config test/jest.json --coverage"`
  - `"test:e2e": "jest --config test/jest-e2e.json"`
- [ ] 检查并修复 `test/jest.json`（兼容 SWC / path alias），新增 `test/jest-e2e.json`。
- [ ] 编写至少 1 组核心单元测试示例与 1 个 `/system/health` E2E 测试示例。

## 4. 环境校验与文档

- [ ] 对齐 `src/app/dtos/app.env.dto.ts` 与 `.env.example`（补充中文注释，去除任何私有 IP/域名硬编码）。
- [ ] 重写 `README.md` 为简洁清晰的中文 NestJS 模板指南。

## 验证命令

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## 回滚点

- 独立提交：`feat(infra): extract storage, mail, messaging modules and complete routing/testing`。
