# 将项目打造为通用 NestJS 后端模板

## 第一要义（North Star）

**将此项目作为一个通用的 NestJS 后端模板项目**，而不是某个特定业务（如原 `a11y-qsl`）的派生工程。

所有模块取舍、依赖保留与架构补齐，都必须服务于以下三个核心标准：
1. **开箱即用（Zero-Friction Bootstrap）**：拉取代码 → 配置 `.env` → 启动依赖 → `pnpm dev` / `pnpm test` / `pnpm build` 即可跑通，不强绑任何单一云厂商或私有地址。
2. **精简克制（Low Cognitive Load）**：只保留几乎每个后端服务都会用到的通用底座（认证、权限、配置、日志、异常、校验、i18n、分页、Swagger、缓存、队列、健康检查），移除特定业务流程和重耦合模块。
3. **可扩展与可复制（Easy to Extend）**：分层清晰、路由完整挂载、测试体系可用、示例规范明确，开发者新开业务时只需照着规范新增模块即可。

## 当前基线（已完成）

- 已从 `vfiee/a11y-qsl` 剥离 `bible` 与 `version` 业务模块及相关 i18n / 策略枚举引用。
- 已切换包管理器为 `pnpm`，修复 pnpm 严格模式下的直接依赖声明与 2 处类型检查问题，`pnpm build` 已通过（0 TS 错误）。
- 已重新初始化 Git 仓库并完成首次提交。

## 现状审计摘要

### 存在的问题
- **路由未挂载导致大量“悬空模块”**：`src/router/router.module.ts` 仅注册了 `RoutesAdminModule`，`health`、`hello`、`country`、`setting`、`reset-password`、`activity`、`password-history`、`session` 的控制器均未挂载。
- **特定云厂商与业务耦合过重**：`aws`（S3/SES/Pinpoint）、`sms`（强依赖 AWS Pinpoint）、`country`（区域数据表）、`verification`（特定邮箱/手机验证流程）、`hello`（冗余占位控制器）。
- **个人/原项目痕迹残留**：`src/main.ts` 中 `new Logger("A11Y-QSL-Main")`、私有集群脚本等。
- **模板核心工程能力缺失**：`test/` 仅含 `jest.json`，无任何单元测试/E2E 测试；`package.json` 缺少 `test` / `test:e2e` / `test:cov` / `typecheck` 脚本（与 `.github/workflows/test.yml` 冲突）。

## 子任务规划

| 子任务 | 目录 | 目标 | 依赖顺序 |
|---|---|---|---|
| 1. 移除非模板必需模块与遗留耦合 | `12-28-prune-non-template-modules` | 移除 `hello`/`country`/`verification`/`setting`/`password-history` 与遗留痕迹，保障主业务流程闭环 | Stage 1（优先执行） |
| 2. 支持用户拥有多角色 | `12-28-user-multi-role` | 将 `User.role` 升级为 `User.roles[]`，改造 JWT、CASL 权限合并与 CRUD | Stage 2 |
| 3. 补齐模板核心缺失模块与工程能力 | `12-28-add-missing-template-modules` | 重构 `storage`/`mail`/`messaging`、挂载完整路由分层、补齐测试/校验/文档 | Stage 3 |
| 4. 改造为 pnpm Workspace 微服务架构 | `12-28-microservices-architecture` | 参考 `ZhongDeAspirePlatform`，重构为 `apps/*` + `packages/*`（RabbitMQ + Redis），拆分 5 个微服务 | Stage 4（基于前 3 阶段整洁代码进行拆分） |

## 跨子任务验收标准

- [ ] 仓库中不存在特定业务模块与原项目 `a11y-qsl` 遗留硬编码。
- [ ] 默认本地环境不依赖 AWS 凭证即可启动与运行核心接口。
- [ ] `pnpm build`、`pnpm typecheck`、`pnpm lint`、`pnpm test` 全部有对应脚本且可执行通过。
- [ ] 健康检查（`/health`）与 Swagger 文档（`/docs`）实际可访问。
- [ ] 每个保留下来的模块都真实挂载并被使用，无无意义死代码或重复导入。
- [ ] **业务流程闭环完整**：移除非模板模块后，用户 CRUD、认证（登录/刷新/登出）、改密/重置密码、审计日志、种子迁移、文件上传、邮件/短信异步队列主链路均保持通畅无断裂。

## 已确认架构决策

1. **三个独立通用基础设施模块（去厂商绑定）**：
   - **`src/modules/storage`**：承接原 `aws` 中 S3 文件上传/预签名逻辑，抽象 `IStorageProvider`，支持 S3 兼容协议与本地默认驱动。
   - **`src/modules/mail`**：整合增强现有 `email` 模块（Nodemailer/SMTP + Handlebars + BullMQ 队列），抽象 `IMailProvider`。
   - **`src/modules/messaging`**：承接原 `sms` 短信发送 + BullMQ 队列逻辑，抽象 `IMessagingProvider`（默认本地日志/Mock，支持可插拔云厂商）。
2. **保留账号辅助模块**：`reset-password`（通用找回/重置密码）、`activity`（通用操作审计日志）。
3. **移除非模板必需模块**：`hello`、`country`、`verification`、`setting`、`password-history`（以及原 `aws` / `sms` / `email` 旧目录名），同时清理 `A11Y-QSL-Main` 等遗留痕迹。
4. **最终保留模块清单**：`auth`、`user`、`role`、`policy`、`session`、`api-key`、`health`、`reset-password`、`activity`、`storage`、`mail`、`messaging`。
