# 重置密码分步流程

## 前置依赖
- 依赖 `12-29-auth-store-and-token-refresh`

## 任务清单
- [ ] 改造 `src/views/login/modules/reset-pwd.vue` 为清晰的分步流程（`ASteps`）：
  1. **输入邮箱请求 OTP**：调用 `POST /public/reset-password/request`（`{ email }`），缓存返回的 `token`、`expiredDate`
  2. **确认重置信息**：调用 `POST /public/reset-password/get/{token}` 校验链接有效性（也支持 URL query 带入 `token` 直接进入步骤 2）
  3. **校验 OTP**：调用 `POST /public/reset-password/verify/{token}`（`{ otp }`）
  4. **设置新密码**：调用 `POST /public/reset-password/reset/{token}`（`{ newPassword }` + 前端确认密码校验）
- [ ] 重置成功后提示并切回 `pwd-login`

## 验收标准
- [ ] 支持完整 4 步流程与 URL 直达 `token` 场景。
- [ ] OTP 过期/无效与 `422` 校验错误提示清晰。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
