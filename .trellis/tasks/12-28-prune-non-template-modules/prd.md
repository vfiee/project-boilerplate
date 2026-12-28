# 移除非模板必需模块与遗留耦合

> 父任务：`12-28-nestjs-template-refinement`
> 第一要义：将此项目作为一个通用的 NestJS 后端模板项目。

## 目标

清理所有违背“通用模板”定位的特定业务模块、强云厂商耦合模块、死代码以及原项目遗留痕迹，让模板骨架保持精简、清晰、易理解。

## 模块审计与移除建议

### A. 建议直接移除/重构的模块与文件

| 目标 | 现状 | 处理方式 |
|---|---|---|
| `src/modules/hello` | 仅 3 个文件的占位控制器，且未挂载路由 | **直接移除**（与 `health` 功能重复，模板不需要冗余 demo） |
| `src/modules/country` | 15 个文件 + seed，含特定国家/区域代码表 | **直接移除**（属于特定业务基础数据） |
| `src/modules/verification` | 13 个文件，特定邮箱/手机核验流程 | **直接移除**（业务流程偏重，耦合度高） |
| `src/modules/aws` | 24 个文件，混杂 `AwsS3Service` / `AwsSESService` / `AwsPinpointService` | **拆分重构后移除 `aws` 命名**：文件上传逻辑迁入通用 `storage` 模块，SES/Pinpoint 迁出为可选 Provider（在子任务 2 落地） |
| `src/modules/sms` | 9 个文件，强绑定 `AwsPinpointService` | **重构重命名**：保留发送短信与 BullMQ Processor 逻辑，不再叫 `sms` / 强绑 `aws`（迁入通用通知/消息模块） |
| 原项目遗留痕迹 | `src/main.ts` (`A11Y-QSL-Main`)、`scripts/start-cluster.sh`、`scripts/monitor-cluster.sh`、`MONGO.README.md` | **直接移除**（特定部署环境的遗留产物） |

### B. 已确认一并移除的模块

| 模块 | 文件数 | 决定 |
|---|---|---|
| `password-history` | 15 | **移除**（仅强合规系统需要） |
| `setting` | 13 | **移除**（通用配置由 env/ConfigService 承担） |

### C. 已确认保留的模块

- 核心底座：`auth`、`user`、`role`、`policy`、`session`、`api-key`、`health`
- 账号辅助：`reset-password`、`activity`
- 通用基础设施（在子任务 2 重构为独立通用模块）：`storage`（原 `aws` S3）、`mail`（原 `email`）、`messaging`（原 `sms`）
- 公共层：`src/common/*`、`src/app/*`

## 同步清理范围

每移除一个模块，必须同步清理：
1. `src/configs/` 中对应的配置项与 `src/configs/index.ts` 注册。
2. `src/app/dtos/app.env.dto.ts`、`.env.example`、`.env-local` 中对应的环境变量。
3. `src/languages/{en,zh-cn}/` 中对应的 i18n JSON 文件。
4. `src/migration/` 中对应的 seed 与 command 注册。
5. `src/worker/` 中对应的 Queue 枚举与 Processor 注册。
6. `src/modules/policy/enums/policy.enum.ts` 中对应的 Subject 枚举。
7. `package.json` 中不再被使用的依赖包（如 `@aws-sdk/*`）。

## 业务流程通畅性保障（核心约束）

> **移除某些模块后，依然要保留通畅的业务逻辑**，不允许出现“删模块导致主流程断裂、半成品报错或死逻辑”。

基于全局静态引用扫描结果，各模块拆除与业务闭环处理方案如下：

| 移除模块 | 外部引用现状 | 闭环重构策略 |
|---|---|---|
| `hello` | 无外部引用 | 直接移除 |
| `setting` | 无外部引用 | 直接移除 |
| `country` | 被 `user`（Entity/Repository/Service/DTO/Controller）、`auth`、`activity`、`migration` 引用 | 将 `UserEntity` 与 `UserMobileNumberEntity` 中的 `country` 引用简化为可选字符串字段（如 `country?: string` / `countryCode?: string`），移除 Mongoose populate/join 依赖，确保用户创建、查询、更新、手机号记录与种子数据全链路通畅 |
| `verification` | 被 `auth.admin.controller.ts`、`user.admin.controller.ts`、`migration.user.seed.ts`、`router` 引用 | 移除独立的 `verification` 模块及核验表；在 `user` 自身保留轻量 `isVerified` / `emailVerified` 状态（默认在种子/创建流程中可用），确保注册、登录、管理端创建用户链路通畅 |
| `password-history` | 被 `auth.admin.controller.ts`、`reset-password.public.controller.ts`、`user.admin.controller.ts`、`activity` DTO、`migration.user.seed.ts`、`router` 引用 | 移除历史密码记录与查重步骤，保留 `auth` 改密、`reset-password` 重置密码、`user` 管理员改密主流程完整通畅（密码哈希/过期/审计日志均正常工作） |

## 验收标准

- [ ] 被确认移除的模块目录全部删除，全局无残留 import / 配置 / env / i18n / enum 引用（`src/metadata.ts` 由构建重新生成）。
- [ ] `src/main.ts` 及全部源码/脚本中无 `a11y-qsl` / `A11Y-QSL` 字样残留。
- [ ] `package.json` 依赖与实际源码引用保持一致（无废弃重型依赖）。
- [ ] 核心业务链路代码审查闭环无断裂：用户创建/查询/更新、登录/刷新/登出、修改密码/重置密码、审计日志、种子迁移。
- [ ] 执行 `pnpm build`、`pnpm typecheck` 通过（0 TypeScript 错误），`pnpm lint` 不因本次移除引入新错误。
