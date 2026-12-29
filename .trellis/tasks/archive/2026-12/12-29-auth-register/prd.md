# 注册页面改造

## 前置依赖
- 依赖 `12-29-auth-store-and-token-refresh`

## 任务清单
- [ ] 改造 `src/views/login/modules/register.vue`：
  - 字段对齐 `AuthSignUpRequestDto`：`email*`、`name*`、`country?`、`password*` + 前端 `confirmPassword`（复用 `createConfirmPwdRule`）
  - 提交调用 `signUp(payload)`（注意后端成功状态码为 `201`）
  - 成功后弹出提示并切回 `pwd-login` 模式

## 验收标准
- [ ] 表单校验（邮箱/密码/确认密码）与后端 `422` 错误提示完整。
- [ ] 注册成功后自动切回登录页。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
