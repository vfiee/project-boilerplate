# 生产化收口总执行计划（implement.md）

## 阶段执行顺序

1. **Stage 1 — `12-28-runnable-services-and-gateway`**（维度 1 / 2 / 3 / 4）
   - 产出：`packages/common` 统一底座（`bootstrap` / `service-client` / `internal-key.guard` / `exception-filter` / `event-bus` RMQ+DLX）+ 5 服务 `main.ts` + Gateway 真实代理与鉴权 + 探针 + 单测。
   - 提交：`feat(gateway): add bootstrap factory, service client, internal auth, proxy, and RabbitMQ event bus`
2. **Stage 2 — `12-28-real-providers-and-cleanup`**（维度 1 / 2 / 3 / 5）
   - 产出：`S3StorageProvider` + `SmtpMailProvider` + 彻底移除旧 `src/modules/{aws,email,sms}` 与 AWS Health 指标 + 按服务 Env 校验 + `distributed-lock` & `idempotency` + 单测。
   - 提交：`feat(common): add S3/SMTP providers, Redis lock/idempotency, and remove legacy aws/email/sms`
3. **Stage 3 — `12-28-e2e-ci-and-specs`**（维度 6 / 7 / 8）
   - 产出：迁移至 **Vitest**（`vitest.config.ts` / `vitest.e2e.config.ts`，替换 Jest）+ Gateway/Demo E2E 测试 + 契约兼容性测试 + 参数化 `Dockerfile` + `docker-compose --profile apps` + `build-docker.ps1`/`.sh` + `scripts/gen-service.mjs` + 迁移模板 + `.github/workflows/*.yml` + `.trellis/spec/backend/`。
   - 提交：`test(ci): add E2E/contract tests, docker orchestration, generator, and backend specs`

## 全量验证命令

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```
