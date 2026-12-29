# 迁移 Views 登录模块

## 前置依赖
- 依赖 `12-29-ts-hooks`、`12-29-ts-stores`、`12-29-ts-router`

## 文件清单（1 个 `.js` + 6 个 `.vue`）
- [ ] `src/views/login/share.js` → `src/views/login/share.ts`（定义登录模式联合类型）
- [ ] `src/views/login/index.vue`
- [ ] `src/views/login/components/themeSchemaSwitch.vue`
- [ ] `src/views/login/modules/code-login.vue`（表单 `model` 与 `rules: Record<string, Rule[]>`）
- [ ] `src/views/login/modules/pwd-login.vue`
- [ ] `src/views/login/modules/register.vue`
- [ ] `src/views/login/modules/reset-pwd.vue`

## 验收标准
- [ ] `views/login/` 下无 `.js` 文件，全部 6 个 `.vue` 文件已标注 `lang="ts"`。
- [ ] 表单模型、校验规则、提交事件类型完整。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
