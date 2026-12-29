# 重构 Login 登录模块与其余视图/根组件

## 覆盖文件（12 个 `.vue`）
- [ ] `src/views/login/modules/register.vue`（103 行）
- [ ] `src/views/login/modules/reset-pwd.vue`（95 行）
- [ ] `src/views/login/modules/pwd-login.vue`（95 行）
- [ ] `src/views/login/modules/code-login.vue`（80 行）
- [ ] `src/views/login/index.vue`（74 行）
- [ ] `src/views/iframe/index.vue`（58 行）
- [ ] `src/views/login/components/themeSchemaSwitch.vue`（55 行）
- [ ] `src/App.vue`（42 行）
- [ ] `src/views/home/index.vue`（20 行）
- [ ] `src/views/exception/403/index.vue`（7 行）
- [ ] `src/views/exception/404/index.vue`（7 行）
- [ ] `src/views/exception/500/index.vue`（7 行）

## 验收标准
- [ ] 统一登录/注册/重置表单结构与校验风格。
- [ ] 全量执行 `vp check`、`pnpm type-check`、`pnpm build`、`pnpm build:test` 均退出码 0。
- [ ] 回归验证 `7003` 注册/登录/资料/刷新/退出链路。
