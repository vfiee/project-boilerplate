# 补齐模板核心缺失模块与工程能力

> 父任务：`12-28-nestjs-template-refinement`
> 第一要义：将此项目作为一个通用的 NestJS 后端模板项目。
> 依赖说明：建议在 `12-28-prune-non-template-modules` 确认保留模块边界后执行。

## 目标

补齐当前项目作为通用 NestJS 后端模板缺失或不可用的关键能力，使其达到“拉取即用、测试可跑、文档清晰、易于扩展”的生产级模板标准。

## 需要补齐的模块与能力

### 1. 完整路由分层与挂载（修复悬空控制器）
当前 `src/router/router.module.ts` 仅注册了 `RoutesAdminModule`，导致健康检查、公共接口、系统接口全部无法访问。需要补齐：
- `RoutesSystemModule`（`/system` 或无前缀）：正式挂载 `HealthSystemController`（确保 `/health` liveness / readiness 可访问）及保留的系统控制器。
- `RoutesPublicModule`（`/public`）：按保留范围挂载公共认证/重置密码等控制器。
- `RoutesSharedModule`（`/shared`）：按保留范围挂载 `SessionSharedController` 等登录态通用控制器。
- `RoutesAdminModule`（`/admin`）：仅保留管理端控制器，保持整洁无冗余。

### 2. 测试体系与 npm/pnpm 脚本补齐
当前 `test/` 仅包含 `jest.json`，且 `package.json` 缺失 `test` 脚本，导致 `.github/workflows/test.yml` 无法通过。需要补齐：
- 在 `package.json` 增加 `test`、`test:watch`、`test:cov`、`test:e2e`、`typecheck` 脚本。
- 配置 Jest 单元测试（`jest.config` 或复用/完善配置）与 E2E 测试配置。
- 至少提供 1 个核心 Service/Helper 单元测试示例与 1 个 `/health` E2E 测试示例，确保 `pnpm test` 和 CI 可绿灯通过。

### 3. 三个独立通用基础设施模块（去厂商绑定）
将原 `aws`、`sms` 与现有 `email` 拆分为三个职责单一、可插拔、本地优先的独立模块：
- **`src/modules/storage`（文件上传）**：承接原 `AwsS3Service` 上传/预签名逻辑，抽象 `IStorageProvider` 接口，支持 S3 兼容协议（MinIO/OSS/R2/AWS S3）及本地磁盘默认驱动，不再使用 `aws` 命名。
- **`src/modules/mail`（发送邮件）**：整合增强现有 `email` 模块（`@nestjs-modules/mailer` + `nodemailer` + Handlebars 模板 + BullMQ 队列），抽象通用 `IMailProvider` 接口，默认支持标准 SMTP（可按需扩展 SES 等 Provider）。
- **`src/modules/messaging`（短信/消息发送）**：承接原 `sms` 发送及 BullMQ 异步队列处理逻辑，不再使用 `aws`/`sms` 强绑定命名，抽象 `IMessagingProvider` 接口（默认提供本地日志/Mock 驱动，支持扩展云厂商实现如 Pinpoint/阿里云等）。
- 完善 `src/app/dtos/app.env.dto.ts` 与 `.env.example` 一一对应，确保启动前环境变量校验准确且报错友好。

### 4. 标准示例与开发者体验（Template DX）
- 提供清晰的中文/双语 `README.md`（重写原 ACK 英文 README）：说明架构分层、目录结构、本地启动（Docker + pnpm）、常用命令、如何新增一个遵循 Repository Pattern + DTO + Swagger + i18n + Policy 的标准模块。
- 检查并完善 Git Hooks（`lint-staged`、`commitlint`）与代码质量命令（`pnpm typecheck`、`pnpm lint`、`pnpm format`）。
- 补齐 `docs/` 或模板模块开发规范，并与 `.trellis/spec/backend/` 对齐（联动 `00-bootstrap-guidelines`）。

## 验收标准

- [ ] `HealthSystemController` 已正式挂载，服务启动后健康检查端点可访问并返回正确状态。
- [ ] 所有保留模块的 Controller 均已归类挂载到对应的 Route Module，无未挂载的悬空 Controller。
- [ ] `package.json` 包含 `test`、`test:e2e`、`test:cov`、`typecheck` 脚本，且 `pnpm typecheck`、`pnpm test`、`pnpm build` 全部通过。
- [ ] `.github/workflows/test.yml` 与 `.github/workflows/linter.yml` 与当前 pnpm 脚本一致。
- [ ] `.env.example` 与 `AppEnvDto` 校验项保持同步，包含清晰中文注释且无私有环境硬编码。
- [ ] `README.md` 已更新为本 NestJS 模板项目的使用指南。
