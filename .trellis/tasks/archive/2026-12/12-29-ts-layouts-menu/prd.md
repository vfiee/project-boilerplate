# 迁移 Layouts Global Menu

## 前置依赖
- 依赖 `12-29-ts-stores`、`12-29-ts-router`

## 文件清单（1 个 `.js` + 7 个 `.vue`）
- [ ] `src/layouts/modules/global-menu/share.js` → `src/layouts/modules/global-menu/share.ts`
- [ ] `src/layouts/modules/global-menu/index.vue`
- [ ] `src/layouts/modules/global-menu/components/first-level-menu.vue`
- [ ] `src/layouts/modules/global-menu/modules/horizontal-menu.vue`
- [ ] `src/layouts/modules/global-menu/modules/horizontal-mix-menu.vue`
- [ ] `src/layouts/modules/global-menu/modules/reversed-horizontal-mix-menu.vue`
- [ ] `src/layouts/modules/global-menu/modules/vertical-menu.vue`
- [ ] `src/layouts/modules/global-menu/modules/vertical-mix-menu.vue`

## 已知隐患（由 `vue-tsc` 首次检查发现）
以下 4 个文件本身已是 `<script lang="ts">`，但存在模板迁移遗留的未安装依赖/旧路径导入（`App` 命名空间、`@sa/materials`、`@sa/color`、`@sa/hooks`、`@elegant-router/types`、`@/constants/app`、`@/store/modules/*`、`@/hooks/common/router`、`@/locales`、`../../../context`）：
- `src/layouts/modules/global-menu/components/first-level-menu.vue`
- `src/layouts/modules/global-menu/modules/horizontal-mix-menu.vue`
- `src/layouts/modules/global-menu/modules/reversed-horizontal-mix-menu.vue`
- `src/layouts/modules/global-menu/modules/vertical-mix-menu.vue`

## 验收标准
- [ ] `global-menu/` 下无 `.js` 文件，全部 7 个 `.vue` 文件已标注 `lang="ts"`。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
