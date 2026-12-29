# 重构 Layouts 核心骨架与 AdminLayout

## 覆盖文件（8 个 `.vue`）
- [ ] `src/layouts/modules/admin/index.vue`（251 行）— 抽离 `useAdminLayout.ts`（显隐状态、gap class、padding class、CSS 变量）
- [ ] `src/layouts/base/index.vue`（88 行）— 抽离 `headerProps` 映射常量，简化模板绑定
- [ ] `src/layouts/modules/global-breadcrumb/index.vue`（58 行）
- [ ] `src/layouts/modules/global-content/index.vue`（54 行）
- [ ] `src/layouts/modules/global-sider/index.vue`（38 行）
- [ ] `src/layouts/modules/global-logo/index.vue`（28 行）
- [ ] `src/layouts/modules/global-footer/index.vue`（13 行）
- [ ] `src/layouts/blank/index.vue`（11 行）

## 验收标准
- [ ] `admin/index.vue` 逻辑与模板清晰分离，无行为变化。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 通过。
