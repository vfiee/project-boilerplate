# 通用 NestJS 模板重构执行计划（implement.md）

## 执行顺序

### Stage 1：执行子任务 `12-28-prune-non-template-modules`
1. 全面扫描 `hello`、`country`、`verification`、`setting`、`password-history` 在 `src/`、`src/configs/`、`src/languages/`、`src/migration/`、`src/router/`、`src/modules/policy/enums/policy.enum.ts`、`src/app/dtos/app.env.dto.ts` 中的引用。
2. 删除上述 5 个模块目录及对应配置、i18n、seed、路由与枚举引用。
3. 清理遗留文件（`scripts/start-cluster.sh`、`scripts/monitor-cluster.sh`、`MONGO.README.md`）和 `src/main.ts` 中的 `A11Y-QSL-Main`。
4. 验证：`pnpm build` 通过，无残留死引用。

### Stage 2：执行子任务 `12-28-user-multi-role`
1. 将 `UserEntity` 的 `role: string` 升级为 `roles: string[]`，更新相关 interfaces、DTO、Repository 和 `user.admin.controller.ts`。
2. 改造 `auth` 的 JWT Payload 及 `user.guard.ts`。
3. 改造 `policy` 的 `PolicyRoleGuard`（任一角色命中即放行）与 `PolicyAbilityGuard`（多角色权限取并集，含 `SUPER_ADMIN` 短路）。
4. 更新 `migration.user.seed.ts` 与角色删除时的引用校验，验证 `pnpm build` 通过。

### Stage 3：执行子任务 `12-28-add-missing-template-modules`
1. **重构 `storage` 模块**：将原 `aws` 中 S3 文件上传/预签名逻辑迁入 `src/modules/storage`，抽象 `IStorageProvider`（支持 `local` / `s3`）。
2. **重构 `mail` 模块**：将原 `email` 与可选 SES 能力整合为 `src/modules/mail`，抽象 `IMailProvider`（默认 SMTP/Nodemailer + Handlebars + BullMQ 队列）。
3. **重构 `messaging` 模块**：将原 `sms` + Pinpoint 逻辑迁入 `src/modules/messaging`，抽象 `IMessagingProvider`（默认本地 Log/Mock + BullMQ 队列，保留扩展点）。
4. 更新所有引用方（`user`、`auth`、`reset-password`、`worker`、`router`、`configs`）并删除旧的 `aws`、`sms`、`email` 目录。
5. **补齐路由分层**：新增 `routes.system.module.ts`、`routes.public.module.ts`、`routes.shared.module.ts`，确保 `health` 及所有保留模块控制器全部正确挂载。
6. **补齐测试与脚本**：在 `package.json` 添加 `test`、`test:watch`、`test:cov`、`test:e2e`、`typecheck`，编写核心单元测试示例与 `/health` E2E 测试示例。
7. **文档与校验同步**：对齐 `AppEnvDto` 与 `.env.example`，更新 `README.md` 为通用 NestJS 模板中文指南。

### Stage 4：执行子任务 `12-28-microservices-architecture`
1. 配置 `pnpm-workspace.yaml`（`apps/*` + `packages/*`）与根 `tsconfig.base.json`。
2. 抽取共享包：`packages/utils` → `packages/contracts` → `packages/common`（含 RabbitMQ `IEventBus` 抽象、Redis、Database、Logger、i18n、Guards、Health）。
3. 拆分 5 个微服务：
   - `apps/identity-service`（认证/多角色用户/角色/策略/会话/API Key/重置密码）
   - `apps/audit-service`（订阅 RabbitMQ 审计事件异步入库 + 查询接口）
   - `apps/infra-service`（`storage` / `mail` / `messaging` 三个独立通用模块 + 订阅 RabbitMQ 事件）
   - `apps/demo-service`（活模板示例微服务）
   - `apps/gateway`（反向代理 + 统一 JWT 鉴权 + 限流 + Header 透传）
4. 更新 `docker-compose.yml`（新增 RabbitMQ）、CI 工作流与根级中文 `README.md`。
5. 全量验证：`pnpm build`、`pnpm typecheck`、`pnpm lint`、`pnpm test`。

## 验证命令

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## 回滚点

- 每个子任务完成后独立验证并提交一次 git commit，便于按阶段回滚。
