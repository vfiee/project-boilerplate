# 执行计划

1. **`12-29-auth-api-and-types`** — 7003 代理、Axios `statusCode`/鉴权/`x-api-key` 适配、封装全部 14 个接口与 DTO
2. **`12-29-auth-store-and-token-refresh`** — `useAuthStore` 双 Token + `roleType` + 401 无感刷新队列 + `logout`/`logout-all`
3. **`12-29-auth-login-and-social`** — 改造 `pwd-login.vue` 对接邮箱密码登录，预留社交登录入口
4. **`12-29-auth-register`** — 改造 `register.vue` 对接 `POST /admin/auth/sign-up`
5. **`12-29-auth-reset-password`** — 改造 `reset-pwd.vue` 实现 `request → get → verify → reset` 分步重置
6. **`12-29-auth-session-and-verify`** — 接入当前/全部设备会话管理与 `7003` 全流程联调验收
