# 改造根 `src/` 目录：按职责迁移为 `packages` 与 `services`

## 1. 背景与目标

当前仓库虽然已建立 `apps/*` + `packages/*` 的 pnpm Workspace 微服务结构，但根目录仍保留了原单体的 `src/` 目录：

- `apps/identity-service/src/identity-service.module.ts` 仍直接 `import { AppModule } from "../../../src/app/app.module"`
- `apps/infra-service/src/infra-service.module.ts` 仍直接 `import { StorageModule, MailModule, MessagingModule } from "../../../src/modules/..."`
- `nest-cli.json`、`tsconfig.json`、`vitest.config.mts`、`dockerfile`、`scripts/runtime-paths.js` 仍包含根 `src/` 路径映射

**目标**：按领域与职责边界将 `src/` 中所有代码归位到 `packages/*`（可复用底座）或 `apps/*`（可独立部署的微服务），最终**彻底移除根目录 `src/`**，形成清晰、零跨服务源码耦合的纯正 Monorepo 架构。

---

## 2. 依赖红线

```text
apps/*  ───►  packages/*  ───►  packages/contracts
  ╳ (禁止 apps/A 直接 import apps/B 的源码；跨服务统一走 HTTP Gateway/ServiceClient 或 RabbitMQ 事件总线)
```

---

## 3. 全量归位映射表

### 3.1 `src/modules/*`（12 个业务/能力模块）

| 原模块 | 归属决策 | 目标位置 | 理由 |
| --- | --- | --- | --- |
| `auth` | 现有服务 | `apps/identity-service/src/modules/auth` | 核心身份认证（JWT / 刷新 / 社交登录） |
| `user` | 现有服务 | `apps/identity-service/src/modules/user` | 用户与多角色资料域 |
| `role` | 现有服务 | `apps/identity-service/src/modules/role` | RBAC 角色管理 |
| `policy` | **独立包 or 现有包** | `packages/policy` 或 `packages/common`（推荐 `packages/common` 先行，避免过碎；若其他业务服务需直接复用 CASL 守卫再拆 `packages/policy`） | 权限守卫（`PolicyRoleGuard`、`PolicyAbilityGuard`）具有跨服务复用价值 |
| `session` | 现有服务 | `apps/identity-service/src/modules/session` | 登录会话管理 |
| `api-key` | 现有服务 | `apps/identity-service/src/modules/api-key` | API Key 鉴权与管理 |
| `reset-password` | 现有服务 | `apps/identity-service/src/modules/reset-password` | 密码重置流程（邮件发送改为事件或调用 `infra-service`） |
| `health` | **按需拆分 / 复用** | `apps/identity-service/src/modules/health`（后续可抽共享健康检查模块至 `packages/common`） | 当前依赖 Mongoose/Terminus，先随 `identity-service` 迁入 |
| `activity` | 现有服务 | `apps/identity-service/src/modules/activity` 或逐步迁移到 `apps/audit-service` | 当前强依赖身份域 `UserEntity` 与 Mongoose 事务，第一期随 `identity-service` 迁入，并预留向 `audit-service` 发布 `audit.recorded` 事件的解耦口 |
| `storage` | 现有服务 | `apps/infra-service/src/modules/storage` | 通用对象存储（`local` / `s3`） |
| `mail` | 现有服务 | `apps/infra-service/src/modules/mail` | 通用邮件发送（`log` / `smtp`） |
| `messaging` | 现有服务 | `apps/infra-service/src/modules/messaging` | 通用消息/短信发送（`log` / 可扩展供应商） |

> **关键解耦点**：当前 `user.admin.controller.ts` 注入了 `StorageService`（用于头像预签名上传）。迁出 `storage` 后，需将共享 DTO/实体（`StorageFileEntity`、`StorageFileSchema`、`StorageFileDto`、`StoragePresign*Dto`）下沉至 `packages/contracts`（纯契约/DTO），并通过 HTTP 调用 `infra-service` 或保留 `packages/storage` 轻量共享包，确保 `identity-service` 不直接 `import apps/infra-service`。

### 3.2 `src/common/*`（9 个通用基础设施模块）

建议新增一个清晰边界的共享包 **`packages/nest-core`**（`@boilerplate/nest-core`），专放依赖 NestJS / Mongoose / Pino / i18n 的服务端公共能力；而 `packages/common`（`@boilerplate/common`）保持轻量、无重型 DB/框架强耦合（仅微服务 bootstrap、event-bus、metrics、lock、idempotency、service-client、utils）。

| 原目录 | 目标位置 |
| --- | --- |
| `src/common/database` | `packages/nest-core/src/database` |
| `src/common/doc` | `packages/nest-core/src/doc` |
| `src/common/file` | `packages/nest-core/src/file` |
| `src/common/helper` | `packages/nest-core/src/helper` |
| `src/common/logger` | `packages/nest-core/src/logger` |
| `src/common/message` | `packages/nest-core/src/message` |
| `src/common/pagination` | `packages/nest-core/src/pagination` |
| `src/common/request` | `packages/nest-core/src/request` |
| `src/common/response` | `packages/nest-core/src/response` |
| `src/common/common.module.ts` | `packages/nest-core/src/common.module.ts` |

*(替代方案：如果不想多一个 package，也可以直接放进 `packages/common/src/nest/`；二选一即可，实施前确认。)*

### 3.3 `src/configs/*`（17 个配置文件）

| 原配置文件 | 目标位置 |
| --- | --- |
| `storage.config.ts`、`mail.config.ts`、`messaging.config.ts` | `apps/infra-service/src/configs/` |
| `app.config.ts`、`auth.config.ts`、`database.config.ts`、`debug.config.ts`、`doc.config.ts`、`helper.config.ts`、`home.config.ts`、`message.config.ts`、`middleware.config.ts`、`redis.config.ts`、`reset-password.config.ts`、`session.config.ts`、`user.config.ts`、`index.ts` | `apps/identity-service/src/configs/`（拆分 `index.ts` 中对 `storage/mail/messaging` 的注册） |

### 3.4 其余根 `src/` 目录与入口文件

| 原路径 | 目标位置 | 说明 |
| --- | --- | --- |
| `src/app/` | `apps/identity-service/src/app/` | 全局模块、中间件、过滤器、环境 DTO（移除不再需要的 `STORAGE_*`/`MAIL_*`/`MESSAGING_*` 强校验或保留可选） |
| `src/router/` | `apps/identity-service/src/router/` | 4 层路由挂载（`system` / `public` / `shared` / `admin`） |
| `src/languages/` | `apps/identity-service/src/languages/` | i18n 文案资源（`en` / `zh-cn`） |
| `src/migration/` | `apps/identity-service/src/migration/` | 数据种子与迁移命令 |
| `src/worker/` | `apps/identity-service/src/worker/` | BullMQ 队列定义 |
| `src/templates/` | `apps/infra-service/src/templates/` | 邮件 Handlebars 模板归属 `infra-service` |
| `src/cli.ts`、`src/instrument.ts`、`src/swagger.ts` | `apps/identity-service/src/` | 迁移 CLI、Sentry、Swagger 入口 |
| `src/main.ts`、`src/metadata.ts` | **删除** | `apps/identity-service/src/main.ts` 已存在；构建元数据由 SWC/Nest 按服务生成 |

---

## 4. 必须同步更新的工程配置

- `tsconfig.json`：移除指向 `src/*` 的旧别名（`@app/*`、`@common/*`、`@modules/*`、`@router/*`、`@worker/*`、`@migration/*`），新增 `@boilerplate/nest-core`（若拆分），并调整 `include` 为 `["apps/**/*", "packages/**/*", "test/**/*"]`。
- `nest-cli.json`：改为 monorepo 多项目配置或按 `apps/<service>` 指定 `sourceRoot` 与 `assets`。
- `package.json`：`prod`、`migrate:seed`、`migrate:remove`、`build` 等脚本同步更新入口路径。
- `vitest.config.mts` & `vitest.e2e.config.mts`：更新 `resolve.alias` 与 `coverage.include` 中的路径（保证继续 **100% 覆盖率**）。
- `vite.config.ts`：更新 `ignorePatterns` 中 `src/metadata.ts`、`src/templates/**` 等旧路径。
- `dockerfile` & `scripts/runtime-paths.js`：更新 `COPY` 资产路径（`languages` / `templates`）与运行时别名映射。
- `README.md` 与 `docs/structure.md`：更新目录结构图。

---

## 5. 分阶段实施顺序

1. **阶段 1 — 锁定边界与解耦点**：确认 `packages/nest-core`（独立包 vs 并入 `packages/common`）及 `storage` 契约下沉方案。
2. **阶段 2 — 下沉公共底座**：迁移 `src/common/*` → `packages/nest-core`（或 `packages/common`）以及 `policy` 守卫，保证编译通过。
3. **阶段 3 — 迁出 `infra-service`**：迁移 `storage` / `mail` / `messaging` + 对应 `configs` + `templates`，解耦 `identity-service` 对 `infra-service` 的源码依赖。
4. **阶段 4 — 迁入 `identity-service`**：迁移剩余业务模块、`app`、`router`、`configs`、`languages`、`migration`、`worker`、`cli`、`instrument`、`swagger`。
5. **阶段 5 — 删除根 `src/` 并更新全部工程配置**：`tsconfig.json`、`nest-cli.json`、`vitest*.mts`、`vite.config.ts`、`dockerfile`、`scripts/runtime-paths.js`、`package.json`。
6. **阶段 6 — 全量验证与回归**：
   - `pnpm check`（Vite+ 格式化 + Lint 0 errors）
   - `pnpm typecheck`（0 errors）
   - `pnpm test:cov`（**100%** 全指标覆盖率）
   - `pnpm test:e2e`（全部通过）
   - `pnpm build`（编译成功）
   - 冒烟启动 `gateway`、`identity-service`、`infra-service` 验证无 DI 异常

---

## 6. 验收标准

- [ ] 根目录 `src/` 已彻底删除，仓库源码只存在于 `apps/*` 与 `packages/*`
- [ ] 无 `apps/A` 直接 `import apps/B` 的跨服务源码引用
- [ ] `pnpm check`、`pnpm typecheck`、`pnpm test:cov`（100%）、`pnpm test:e2e`、`pnpm build` 全部通过
- [ ] Docker 构建与运行时路径别名正常工作
- [ ] `README.md` 与目录结构文档已更新

## 7. 风险与注意事项

- 本次属于**大规模文件移动 + 别名重写**，建议严格按阶段提交，每个阶段保持可编译可测试，禁止一次性无验证全改。
- `storage` 被 `user` 头像上传使用，必须先做好契约下沉 / HTTP 解耦方案，避免产生 `identity-service → infra-service` 的非法跨服务源码依赖。
- 实施前请确认以下 2 个架构决策：
  1. `src/common/*` 是**新建独立包 `packages/nest-core`**，还是**直接合并进现有 `packages/common`**？
  2. `src/modules/policy`（多角色 CASL 守卫）是**拆为独立包 `packages/policy`**，还是**放进 `packages/nest-core` / `packages/common`**？
