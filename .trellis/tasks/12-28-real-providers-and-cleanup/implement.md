# 实施清单 — Stage 2（真实驱动、旧目录收口与分布式锁/幂等）

- [ ] **S3 兼容存储驱动**：
  - 新增 `src/modules/storage/providers/s3-storage.provider.ts`（支持 `endpoint`、`forcePathStyle`）。
  - `StorageModule` 按 `STORAGE_DRIVER=local|s3` 动态装配。
- [ ] **SMTP 邮件驱动**：
  - 新增 `src/modules/mail/providers/smtp-mail.provider.ts`（封装 `nodemailer` + Handlebars）。
  - `MailModule` 按 `MAIL_PROVIDER=log|smtp` 动态装配。
- [ ] **彻底清理旧目录与 AWS Health 指标**：
  - 扫描并替换 `user`、`auth`、`reset-password`、`worker`、`router`、`migration` 中对 `aws` / `email` / `sms` 的引用。
  - 删除 `src/modules/{aws,email,sms}/`、`src/configs/{aws,email}.config.ts`、`src/modules/health/indicators/health.aws-*.indicator.ts`、`src/modules/health/dtos/response/health.aws.response.dto.ts`。
  - 同步更新 `src/configs/index.ts`。
- [ ] **`packages/common` 并发与配置工具**：
  - 新增 `src/distributed-lock.ts`（`IDistributedLock`、`InMemoryDistributedLock`、`withLock`）
  - 新增 `src/idempotency.ts`（`IIdempotencyStore`、`InMemoryIdempotencyStore`、`executeOnce`）
  - 新增 `src/env.ts`（`validateRequiredEnv(serviceName, requiredKeys)`）
  - 从 `src/index.ts` 统一导出。
- [ ] 更新 `.env.example`（补充 `INTERNAL_API_KEY` 与各服务端口）。
- [ ] 补充分布式锁、幂等防重与 Env 校验单元测试。

## 验证命令

```powershell
pnpm typecheck
pnpm build
pnpm test
```
