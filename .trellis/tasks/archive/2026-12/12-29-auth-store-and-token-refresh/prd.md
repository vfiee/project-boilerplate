# Auth Store 改造与无感刷新令牌

## 前置依赖
- 依赖 `12-29-auth-api-and-types`

## 任务清单
- [ ] 改造 `src/stores/modules/auth/index.ts`：
  - 存储结构对齐 `AuthLoginResponseDto`（`tokenType`, `roleType`: `"SUPER_ADMIN" | "ADMIN" | "USER"`, `expiresIn`, `accessToken`, `refreshToken`）
  - 持久化至 `localStorage`（`STORAGE_USERINFO_KEY`）
  - `roles` getter 映射自 `[roleType]`（兼容路由守卫 `authStore.roles.some(...)`）
  - `isLogin` 基于 `Boolean(accessToken)`
  - 新增 `login(payload)`、`refresh()`、`logout()`（调 `POST /admin/auth/logout`）、`logoutAll()`（调 `POST /admin/auth/logout-all`），异常时仍确保本地清理并跳转 `/login`
- [ ] 在 `src/services/axios/index.ts` 实现 **401 无感刷新队列**：
  - 捕获 `statusCode === 5000` / HTTP `401`（排除登录与刷新接口自身）
  - 单飞刷新 `POST /admin/auth/refresh`（携带 `refreshToken`）
  - 并发请求入队等待新 `accessToken` 后自动重放
  - 刷新失败则清空登录态并跳转 `/login`

## 验收标准
- [ ] 并发 401 时仅发起 1 次 `/admin/auth/refresh` 请求。
- [ ] 退出当前/全部设备均能正确清理本地凭证并跳转 `/login`。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
