# Auth/重置密码/会话 API 封装与 Axios 适配

## 前置依赖
- 无（`12-29-auth-module` 首个子任务）

## 任务清单
- [ ] 配置 `src/config/env/index.ts` 与 `vite.config.ts` 的 `server.proxy` 指向 `http://127.0.0.1:7003`（保持 `server.open: false`）
- [ ] 在 `src/typings/env.d.ts` 预留 `readonly VITE_API_KEY?: string`（供需要 `xApiKey` 的接口注入 `x-api-key`）
- [ ] 改造 `src/services/axios/index.ts`：
  - 兼容 `identity-service` 响应包络 `{ statusCode, message, _metadata, data }`
  - 支持请求头 `Authorization: Bearer <accessToken>`、`x-custom-lang`、`x-api-key`（可选通过 `AxiosRequestConfig` 自定义开关，如 `useRefreshToken?: boolean`、`useApiKey?: boolean`）
- [ ] 新增 `src/services/modules/auth/types.ts` 定义全部 DTO
- [ ] 新增 `src/services/modules/auth/index.ts` 封装全部 **14 个接口**：
  - Auth：`loginByCredential`、`loginBySocialApple`、`loginBySocialGoogle`、`signUp`、`refreshAuthToken`、`logoutCurrent`、`logoutAllDevices`
  - ResetPassword：`requestResetPassword`、`getResetPasswordInfo`、`verifyResetPasswordOtp`、`resetPasswordByToken`
  - Session：`fetchCurrentSession`、`fetchMySessions`、`revokeMySession`
- [ ] 从 `src/services/index.ts` 统一导出

## 验收标准
- [ ] 14 个接口均具完整 TS 泛型类型，无 `any`。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
