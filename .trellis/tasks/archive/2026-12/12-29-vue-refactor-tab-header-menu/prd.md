# 重构 Global Tab / Header / Menu 模块

## 覆盖文件（10 个 `.vue`）
- [ ] `src/layouts/modules/global-tab/index.vue`（154 行）— 抽离 `useTabScroll.ts`（`scrollToActiveTab`、`scrollByClientX`、`removeFocus`）
- [ ] `src/layouts/modules/global-tab/context-menu.vue`（119 行）— 抽离菜单选项与 action 映射
- [ ] `src/layouts/modules/global-header/index.vue`（70 行）
- [ ] `src/layouts/modules/global-header/components/user-avatar.vue`（65 行）— 抽离下拉操作 handler
- [ ] `src/layouts/modules/global-menu/modules/vertical-menu.vue`（62 行）— 复用 `share.ts` 的 `handleClickMenu`
- [ ] `src/layouts/modules/global-menu/index.vue`（51 行）
- [ ] `src/layouts/modules/global-header/components/menu-toggler.vue`（49 行）
- [ ] `src/layouts/modules/global-menu/modules/horizontal-menu.vue`（40 行）— 复用 `share.ts` 的 `handleClickMenu`
- [ ] `src/layouts/modules/global-tab/reloadButton.vue`（24 行）
- [ ] `src/layouts/modules/global-header/components/theme-button.vue`（21 行）

## 验收标准
- [ ] 消除 `horizontal-menu` 与 `vertical-menu` 重复的菜单点击逻辑。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 通过。
