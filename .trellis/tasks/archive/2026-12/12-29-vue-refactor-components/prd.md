# 重构公共组件层（pageTab / colorPicker 等）

## 覆盖文件（12 个 `.vue`）
- [ ] `src/components/pageTab/index.vue`（161 行）— 检查样式与组件映射逻辑是否可精简
- [ ] `src/components/colorPicker/index.vue`（114 行）— 抽离 `useColorPicker` 并补充 `onBeforeUnmount` 销毁 `Pickr` 实例
- [ ] `src/components/buttonIcon/index.vue`（56 行）
- [ ] `src/components/pickerEnv/index.vue`（55 行）
- [ ] `src/components/betterScroll/index.vue`（46 行）— 检查 `onBeforeUnmount` 销毁实例
- [ ] `src/components/exception/index.vue`（40 行）
- [ ] `src/components/pageTab/chrome-tab-bg.vue`（37 行）
- [ ] `src/components/pageTab/chrome-tab.vue`（32 行）
- [ ] `src/components/appProvider/index.vue`（32 行）
- [ ] `src/components/pageTab/button-tab.vue`（27 行）
- [ ] `src/components/fullScreenIcon/index.vue`（26 行）
- [ ] `src/components/darkModeContainer/index.vue`（17 行）

## 验收标准
- [ ] `Pickr` / `BetterScroll` 生命周期完整无内存泄漏。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 通过。
