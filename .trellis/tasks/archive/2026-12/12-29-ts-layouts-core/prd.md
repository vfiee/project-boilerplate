# 迁移 Layouts 核心骨架与 admin

## 前置依赖
- 依赖 `12-29-ts-stores`、`12-29-ts-router`

## 文件清单（2 个 `.js` + 6 个 `.vue`）
- [ ] `src/layouts/modules/admin/props.js` → `src/layouts/modules/admin/props.ts`（导出 `AdminLayoutProps`，修复未定义的 `LAYOUT_MAX_Z_INDEX`）
- [ ] `src/layouts/modules/admin/index.js` → `src/layouts/modules/admin/index.ts`
- [ ] `src/layouts/modules/admin/index.vue`
- [ ] `src/layouts/base/index.vue`
- [ ] `src/layouts/blank/index.vue`
- [ ] `src/layouts/modules/global-breadcrumb/index.vue`
- [ ] `src/layouts/modules/global-content/index.vue`
- [ ] `src/layouts/modules/global-footer/index.vue`

## 验收标准
- [ ] 上述目录无 `.js` 文件，全部 6 个 `.vue` 文件已标注 `lang="ts"`。
- [ ] `LAYOUT_MAX_Z_INDEX` 未定义问题已修复。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
