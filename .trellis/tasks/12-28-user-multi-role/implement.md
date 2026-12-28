# 实施细化清单 — 支持用户拥有多角色（RBAC Multi-Role）

> 任务目录：`.trellis/tasks/12-28-user-multi-role`
> 前置条件：`12-28-prune-non-template-modules` 已完成并通过构建。

## 1. 数据模型与 Repository 层

- [ ] `src/modules/user/repository/entities/user.entity.ts`：
  - 将 `role: string` 改为 `roles: string[]`（`@DatabaseProp({ required: true, type: [String], ref: RoleEntity.name, index: true })`）。
- [ ] `src/modules/user/interfaces/user.interface.ts`、`user.service.interface.ts`：
  - `IUserDoc` / `IUserEntity` 中的 `role: RoleDoc` → `roles: RoleDoc[]`。
  - 创建/更新方法入参支持 `roles: string[]`。
- [ ] `src/modules/user/repository/repositories/user.repository.ts`：
  - Populate 配置由 `role` 改为 `roles`。
  - 增加按角色 ID 集合筛选（`{ roles: { $in: roleIds } }`）与“检查角色是否仍被用户引用”方法 `existsByRoleId(roleId: string)`。

## 2. DTO、Service 与 Controller 层

- [ ] 请求 DTO：
  - `src/modules/user/dtos/request/user.create.request.dto.ts`：`role` → `roles: string[]`（`@IsArray()`, `@ArrayNotEmpty()`, `@ArrayUnique()`, `@IsString({ each: true })`）。
  - 更新/查询 DTO 中同步支持 `roles`。
- [ ] 响应 DTO（同步更新 Swagger 注解）：
  - `user.get.response.dto.ts`
  - `user.list.response.dto.ts`
  - `user.profile.response.dto.ts`
  - `user.short.response.dto.ts`
- [ ] `src/modules/user/services/user.service.ts` 与 `controllers/user.admin.controller.ts`：
  - 创建/更新用户时校验传入的所有 `roleId` 均存在且 `isActive === true`。
  - 保留至少 1 个角色的业务约束。
- [ ] `src/modules/role/services/role.service.ts` 与 `controllers/role.admin.controller.ts`：
  - 删除角色前检查 `users.roles` 是否包含该角色，防止产生悬空引用。

## 3. 认证与权限守卫层（Auth / Policy）

- [ ] `src/modules/auth/interfaces/auth.interface.ts`、`auth.service.ts`：
  - JWT Access/Refresh Payload 中使用 `roles: ENUM_POLICY_ROLE_TYPE[]`（或 `{ _id, type }[]` 轻量结构）。
  - 登录/刷新签发逻辑读取用户所有启用角色。
- [ ] `src/modules/user/guards/user.guard.ts`：
  - 校验用户存在且 `roles` 非空、至少有一个启用角色。
- [ ] `src/modules/policy/guards/policy.role.guard.ts`：
  - 判定语义：**OR**（用户任一启用角色的 `type` 命中 `@PolicyRoleProtected(...)` 列表即放行）。
- [ ] `src/modules/policy/factories/policy.factory.ts` 与 `policy.ability.guard.ts`：
  - 任一角色为 `SUPER_ADMIN` 时直接 `can(MANAGE, ALL)`。
  - 否则遍历所有启用角色，合并其 `permissions`（取并集）构建 CASL `Ability`。
- [ ] `src/modules/policy/decorators/policy.decorator.ts`：
  - 更新类型标注与文档说明。

## 4. 迁移种子与单元测试

- [ ] `src/migration/seeds/migration.user.seed.ts`：
  - 将 `role: roleId` 改为 `roles: [roleId]`。
  - 新增一个多角色示例种子用户（如同时拥有 `ADMIN` 与 `USER`）。
- [ ] 新增单元测试：
  - `policy.ability.guard.spec.ts`：单角色、多角色权限并集、`SUPER_ADMIN` 短路、无权限拒绝。
  - `policy.role.guard.spec.ts`：多角色命中任一放行、全部不命中拒绝。

## 验证命令

```powershell
pnpm build
pnpm lint
pnpm test
```

## 回滚点

- 独立提交：`feat(rbac): support multiple roles per user with merged CASL abilities`。
