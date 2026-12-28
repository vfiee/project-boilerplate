# 架构建议与避坑指南 — Stage 2（真实驱动、旧目录收口与并发/配置）

## 设计核心

- **依赖倒置 + 双模驱动**：业务只依赖 `IStorageProvider` / `IMailProvider` / `IMessagingProvider` 抽象接口，默认本地驱动（`local` / `log`）零外部凭证即可启动和跑单测；通过 `.env` 一键切换 `s3` / `smtp`。
- **`S3StorageProvider` 必须支持 `endpoint` + `forcePathStyle: true`**：一套代码同时兼容 AWS S3、MinIO、阿里云 OSS、Cloudflare R2。
- **按服务精简 Env 校验**：不同服务只校验自己强依赖的变量（如 `gateway` 不校验 `DATABASE_URL`，`infra-service` 按驱动决定是否校验 `STORAGE_S3_*`）。

## 关键避坑清单

1. **删除 `src/modules/aws` / `email` / `sms` 时的隐式引用**：除了 TS `import`，还要排查 `src/configs/index.ts`、`src/router/`、`src/worker/`、`src/migration/` 和自动生成的 `src/metadata.ts`（删除后构建重新生成）。
2. **分布式锁误删他人锁**：释放锁时必须校验 `lockValue`（Redis 中用 Lua 脚本原子 `GET + DEL`），避免任务超时后误释放下一个持有者的锁。
3. **幂等键过期策略**：消费端 `eventId` 幂等记录要设合理 TTL（如 24h），且仅在业务执行成功后标记完成，失败时允许重试。
4. **生产错误脱敏遗漏**：`GlobalHttpExceptionFilter` 在 `NODE_ENV=production` 时不仅要隐藏 `stack`，还要隐藏下游内网地址（如 `http://127.0.0.1:7003`）和 MongoDB 原始报错。

## 验证重点

- 全局搜索 `modules/aws`、`modules/email`、`modules/sms`、`health.aws-` 为 **0 结果**
- 本地无 S3 / 无 SMTP 凭证时服务仍可启动且单测全绿
