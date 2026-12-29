# 设备会话管理与全流程联调验收

## 前置依赖
- 依赖 `12-29-auth-api-and-types`、`12-29-auth-store-and-token-refresh`、`12-29-auth-login-and-social`、`12-29-auth-register`、`12-29-auth-reset-password`

## 任务清单
- [ ] 在 `src/layouts/modules/global-header/components/user-avatar.vue` 下拉菜单新增：
  - **设备会话管理**（打开弹窗/抽屉展示）：
    - `GET /shared/session/current`（高亮当前设备）
    - `GET /shared/session/list`（分页展示 `ACTIVE`/`REVOKED`、IP、UserAgent、过期时间）
    - `DELETE /shared/session/revoke/{session}`（撤销单设备会话，二次确认）
  - **退出登录**（`POST /admin/auth/logout`）
  - **退出所有设备**（`POST /admin/auth/logout-all`，二次确认）
- [ ] 对接 `http://127.0.0.1:7003` 全流程联调（注册 → 登录 → 刷新令牌 → 会话查看/撤销 → 退出当前/全部 → 重置密码）
- [ ] 全量执行：`pnpm peers check`、`vp check`、`pnpm type-check`、`pnpm build`

## 验收标准
- [ ] 全部 14 个 Auth/ResetPassword/Session 接口联调结论清晰。
- [ ] 全部质量检查退出码为 **0**。
