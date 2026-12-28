# 后端质量与测试规范

- **测试框架**：统一使用 **Vitest**（`unplugin-swc` 支持 NestJS 装饰器元数据）。
- **覆盖率门禁**：核心重构范围（`packages/common`、`packages/contracts`、`apps/*`、`storage`/`mail`/`messaging`、`policy/guards`）严格执行 **100% 覆盖率**（`lines` / `functions` / `branches` / `statements`）。
- **提交前必须通过**：
  - `pnpm typecheck`
  - `pnpm test:cov`
  - `pnpm test:e2e`
  - `pnpm build`
- **多角色 RBAC 约定**：
  - `PolicyRoleGuard` 采用 **OR** 语义（任一启用角色命中即放行）。
  - `PolicyAbilityGuard` 合并所有启用角色权限取并集，`SUPER_ADMIN` 短路放行。
- **双模驱动原则**：外部依赖（RabbitMQ / S3 / SMTP / Messaging）均通过抽象接口注入，默认本地驱动零外部凭证即可运行与测试。
