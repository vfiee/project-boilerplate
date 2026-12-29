# 重构 Theme Drawer 主题抽屉模块

## 覆盖文件（8 个 `.vue`）
- [ ] `src/layouts/modules/theme-drawer/modules/page-fun.vue`（180 行）— 分组整理或抽离表单配置项数组驱动渲染
- [ ] `src/layouts/modules/theme-drawer/modules/dark-mode.vue`（97 行）— 抽离主题模式选项常量
- [ ] `src/layouts/modules/theme-drawer/components/layout-mode-card.vue`（87 行）
- [ ] `src/layouts/modules/theme-drawer/modules/layout-mode.vue`（84 行）
- [ ] `src/layouts/modules/theme-drawer/modules/theme-color.vue`（49 行）
- [ ] `src/layouts/modules/theme-drawer/index.vue`（42 行）
- [ ] `src/layouts/modules/theme-drawer/modules/config-operation.vue`（39 行）
- [ ] `src/layouts/modules/theme-drawer/components/setting-item.vue`（23 行）

## 验收标准
- [ ] 移除冗余注释代码，选项映射集中管理。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 通过。
