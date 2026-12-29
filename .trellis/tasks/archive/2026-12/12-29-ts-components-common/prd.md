# 迁移 App.vue 与通用基础组件

## 前置依赖
- 依赖 `12-29-ts-stores`

## 文件清单（8 个 `.vue`）
- [ ] `src/App.vue`
- [ ] `src/components/appProvider/index.vue`
- [ ] `src/components/betterScroll/index.vue`（标注 `@better-scroll/core` 实例类型）
- [ ] `src/components/buttonIcon/index.vue`
- [ ] `src/components/colorPicker/index.vue`（标注 `@simonwep/pickr` 实例与回调类型）
- [ ] `src/components/darkModeContainer/index.vue`
- [ ] `src/components/exception/index.vue`
- [ ] `src/components/fullScreenIcon/index.vue`

## 验收标准
- [ ] 以上 8 个 `.vue` 文件全部使用 `<script setup lang="ts">`（或 `lang="tsx"`）。
- [ ] Props/Emits 使用泛型类型声明。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
