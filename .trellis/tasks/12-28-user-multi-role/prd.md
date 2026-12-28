# 支持用户拥有多角色（RBAC Multi-Role）

> 父任务：`12-28-nestjs-template-refinement`
> 依赖说明：建议在 `12-28-prune-non-template-modules` 清理完 `user` / `auth` / `policy` 相关无关依赖后执行，避免重复改写同一批文件。

## 背景与目标

当前 `UserEntity` 为单角色模型（`role: string`），对于通用 NestJS 后端模板而言，真实项目普遍需要一个用户同时拥有多个角色（例如同时具备 `ADMIN` 与 `EDITOR`，或多种业务角色），并将多个角色的权限合并计算。

本任务将用户角色模型升级为**多角色数组模型**（`roles: string[]`，关联 `RoleEntity` 集合），确保认证、权限守卫、用户 CRUD、迁移种子全链路通畅。

## 需求范围与改造点

### 1. 数据模型层（User）
- `src/modules/user/repository/entities/user.entity.ts`：`role: string` → `roles: string[]`（`type: [String]`, `ref: RoleEntity.name`, `index: true`, 必填且非空数组）。
- `src/modules/user/interfaces/user.interface.ts` 与 `user.service.interface.ts`：同步更新 User 文档/填充后的类型定义（`roles: RoleDoc[]`）。
- `src/modules/user/repository/repositories/user.repository.ts`：查询/列表支持按 `roles` populate 及按角色筛选（`$in`）。

### 2. DTO 与接口层（User / Role）
- `user.create.request.dto.ts` 等请求 DTO：`role` → `roles: string[]`（校验 `@IsArray()`, `@ArrayNotEmpty()`, `@ArrayUnique()`, `@IsUUID` / 字符串 ID 校验）。
- 响应 DTO（`user.get.response.dto.ts`、`user.list.response.dto.ts`、`user.profile.response.dto.ts`、`user.short.response.dto.ts`）：输出 `roles` 数组（Swagger 文档同步更新）。
- `user.admin.controller.ts`：创建/更新用户支持分配多个角色，并校验所有角色均存在且处于可用状态；删除角色时检查是否被任一用户的 `roles` 引用。

### 3. 认证与授权层（Auth / Policy）
- `src/modules/auth/interfaces/auth.interface.ts` 与 `auth.service.ts`：JWT Payload 中携带 `roles`（类型数组 / 角色类型集合，避免冗余大对象）并兼容多角色判断。
- `src/modules/user/guards/user.guard.ts`：校验用户至少拥有一个有效角色。
- `src/modules/policy/guards/policy.ability.guard.ts` & `policy.role.guard.ts`：
  - **Role 判断**：用户 `roles` 中**任一角色类型**命中允许列表即放行（OR 语义）。
  - **Ability (CASL) 合并**：合并用户所有启用角色的 `permissions` 构建 CASL `Ability`；任一角色拥有 `SUPER_ADMIN` 时直接拥有全量管理权限。

### 4. 迁移与种子数据
- `src/migration/seeds/migration.user.seed.ts`：种子用户改用 `roles: [roleId]` 写入（可增加一个多角色示例账号用于验证）。

## 验收标准

- [ ] `UserEntity` 使用 `roles: string[]` 关联 `RoleEntity`，创建/查询/更新用户均可正确处理多角色。
- [ ] JWT Payload 与 `UserGuard` 正确传递和校验多角色。
- [ ] `PolicyRoleGuard` 按“任一角色命中即放行”判定；`PolicyAbilityGuard` 正确合并多个角色的权限集合（并集），`SUPER_ADMIN` 拥有全局权限。
- [ ] 种子迁移可正常创建包含单角色与多角色的测试用户。
- [ ] 提供针对多角色权限合并与 RoleGuard 的单元测试用例，且 `pnpm typecheck`、`pnpm test`、`pnpm build` 全部通过。
