# 补齐真实驱动、清理旧目录与分布式锁/幂等

> 父任务：`12-28-production-ready-microservices` | **Stage 2（覆盖维度 1 / 2 / 3 / 5）**

## 目标

补齐生产可用的 S3 对象存储与 SMTP 邮件真实驱动，彻底删除 `src/` 中遗留的 `aws` / `email` / `sms` 旧目录与 AWS Health 指标，按服务精简 Env 校验，并在 `packages/common` 补齐分布式锁与消息幂等 helper。

## 验收标准

- [ ] `src/modules/storage` 新增 `S3StorageProvider`（兼容 MinIO / 阿里云 OSS / R2 / AWS S3），通过 `STORAGE_DRIVER=local|s3` 切换。
- [ ] `src/modules/mail` 新增 `SmtpMailProvider`（基于 `nodemailer` + Handlebars 模板），通过 `MAIL_PROVIDER=log|smtp` 切换。
- [ ] 彻底删除 `src/modules/aws`、`src/modules/email`、`src/modules/sms`、`src/configs/{aws,email}.config.ts` 及 3 个 AWS Health 指标。
- [ ] `packages/common` 新增 `IDistributedLock`（`InMemoryDistributedLock` + Redis 契约）与 `IIdempotencyStore`（`executeOnce`）。
- [ ] 提供按服务校验必需环境变量的轻量 helper（如 `validateRequiredEnv(serviceName, keys)`，Gateway 不强要求 `DATABASE_URL`）。
- [ ] `.env.example` 保持为单一事实来源，含 `INTERNAL_API_KEY`、`RABBITMQ_URL`、`STORAGE_*`、`MAIL_*`、`MESSAGING_*` 与 5 服务端口。
- [ ] 全局搜索无 `modules/aws`、`modules/email`、`modules/sms` 残留引用，`pnpm typecheck`、`pnpm build`、`pnpm test` 全绿。
