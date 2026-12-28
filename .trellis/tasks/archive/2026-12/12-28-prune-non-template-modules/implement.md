# 实施细化清单 — 移除非模板必需模块与遗留耦合

> 任务目录：`.trellis/tasks/12-28-prune-non-template-modules`
> 核心原则：**移除模块后必须保持核心业务链路完整通畅，零悬空引用，零半成品报错。**

## 1. 零耦合模块直接删除

- [ ] 删除 `src/modules/hello/`
- [ ] 删除 `src/modules/setting/`
- [ ] 删除对应 i18n 文件：
  - `src/languages/en/hello.json`、`src/languages/zh-cn/hello.json`
  - `src/languages/en/setting.json`、`src/languages/zh-cn/setting.json`
- [ ] 删除遗留部署文件与标识：
  - `scripts/start-cluster.sh`、`scripts/monitor-cluster.sh`、`MONGO.README.md`
  - `src/main.ts` 中 `new Logger("A11Y-QSL-Main")` → `new Logger("NestJS-Boilerplate")`

## 2. 拆除 `country` 模块（保持 `user` / `activity` / `auth` 闭环）

- [ ] 修改 `src/modules/user/repository/entities/user.entity.ts`：
  - 移除 `CountryEntity` 导入；若有 `country` 字段则改为可选字符串 `country?: string`。
- [ ] 修改 `src/modules/user/repository/entities/user.mobile-number.entity.ts`：
  - 移除 `CountryEntity` ref，`country` 改为可选字符串 `country?: string`（或 `countryCode?: string`）。
- [ ] 修改 `src/modules/user/interfaces/user.interface.ts`、`user.service.interface.ts`：
  - 移除 `CountryDoc` 导入与参数类型依赖。
- [ ] 修改 `src/modules/user/repository/repositories/user.repository.ts`：
  - 移除 `CountryEntity` populate/join。
- [ ] 修改 `src/modules/user/services/user.service.ts`、`controllers/user.admin.controller.ts`：
  - 移除 `CountryService` / `CountryDoc` 检查逻辑，保留完整的用户创建、查询、更新、手机号记录流程。
- [ ] 修改响应 DTO：`user.list.response.dto.ts`、`user.mobile-number.response.dto.ts`、`user.profile.response.dto.ts`（`CountryShortResponseDto` → `string`）。
- [ ] 修改 `src/modules/activity/repository/repositories/activity.repository.ts` 与 `src/modules/auth/controllers/auth.admin.controller.ts`：移除 `country` 关联引用。
- [ ] 删除 `src/modules/country/`、`src/migration/seeds/migration.country.seed.ts`、`src/languages/{en,zh-cn}/country.json`。

## 3. 拆除 `verification` 模块（保持注册/登录/创建用户闭环）

- [ ] 检查 `UserVerificationEntity`（位于 `user` 模块内）：保留轻量 `emailVerified` / `isActive` 状态字段，确保用户状态与登录校验不中断。
- [ ] 修改 `src/modules/auth/controllers/auth.admin.controller.ts`、`src/modules/user/controllers/user.admin.controller.ts`：移除对 `VerificationService` 的调用。
- [ ] 修改 `src/migration/seeds/migration.user.seed.ts`：移除 `VerificationModule` / `VerificationService` 依赖，种子用户直接设置验证完成状态。
- [ ] 删除 `src/modules/verification/`、`src/configs/verification.config.ts`、`src/languages/{en,zh-cn}/verification.json`。
- [ ] 从 `src/configs/index.ts` 移除 `VerificationConfig`。

## 4. 拆除 `password-history` 模块（保持改密/重置密码闭环）

- [ ] 修改 `src/modules/auth/controllers/auth.admin.controller.ts`：移除历史密码查重与写入，完整保留旧密码校验、新密码哈希、过期时间更新与审计日志。
- [ ] 修改 `src/modules/reset-password/controllers/reset-password.public.controller.ts`：移除历史密码查重与写入，保留重置 token 校验、密码更新与通知。
- [ ] 修改 `src/modules/user/controllers/user.admin.controller.ts`：移除管理员改密时的历史密码写入。
- [ ] 修改 `src/modules/activity/dtos/request/activity.create-by-admin.response.dto.ts`：移除 `password-history` 枚举引用。
- [ ] 修改 `src/migration/seeds/migration.user.seed.ts`：移除历史密码种子写入。
- [ ] 删除 `src/modules/password-history/`、`src/languages/{en,zh-cn}/passwordHistory.json`。

## 5. 统一收尾与校验

- [ ] 清理 `src/router/routes/routes.admin.module.ts` 与 `src/migration/migration.module.ts`（同时去除重复导入的 `CountryModule`）。
- [ ] 更新 `src/modules/policy/enums/policy.enum.ts`：移除 `COUNTRY`、`PASSWORD_HISTORY` 等已删除模块的 Subject。
- [ ] 全局搜索确认零残留：`hello`、`country`、`verification`、`setting`、`password-history`、`A11Y-QSL`。
- [ ] 删除自动生成的旧 `src/metadata.ts`（由 `pnpm build` 重新生成）。

## 验证命令

```powershell
pnpm build
pnpm lint
```

## 回滚点

- 独立提交：`chore: prune non-template modules while keeping core flows intact`。
