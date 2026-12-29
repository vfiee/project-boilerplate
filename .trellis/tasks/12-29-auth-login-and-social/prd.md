# 登录页面改造（邮箱密码与社交登录）

## 前置依赖
- 依赖 `12-29-auth-store-and-token-refresh`

## 任务清单
- [ ] 改造 `src/views/login/modules/pwd-login.vue`：
  - 表单字段改为 `email` + `password`（对齐 `AuthLoginRequestDto`）
  - 邮箱与密码校验复用 `useFormRules()`（`formRules.email`、`formRules.pwd`）
  - 提交调用 `authStore.login({ email, password })`，绑定 `authStore.loginLoading`
  - 登录成功后跳转到 `route.query.redirect` 或 `/index`
  - 友好展示后端 `422`（`statusCode: 5030`）与账号异常提示
- [ ] 在 `src/views/login/modules/pwd-login.vue`（或 `src/views/login/components/`）预留 Apple / Google 社交登录按钮及调用入口（对接 `loginBySocialApple` / `loginBySocialGoogle`）
- [ ] 核实 `code-login.vue` 是否暂时隐藏入口（`identity-service` 文档暂无手机验证码登录接口）

## 验收标准
- [ ] 使用邮箱和密码登录成功获取双 Token 并跳转首页。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
