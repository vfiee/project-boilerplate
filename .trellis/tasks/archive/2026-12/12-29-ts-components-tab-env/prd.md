# 迁移 pageTab 与 pickerEnv 组件

## 前置依赖
- 依赖 `12-29-ts-config`、`12-29-ts-utils`

## 文件清单（2 个 `.js` + 5 个 `.vue`）
- [ ] `src/components/pageTab/shared.js` → `src/components/pageTab/shared.ts`
- [ ] `src/components/pageTab/button-tab.vue`
- [ ] `src/components/pageTab/chrome-tab.vue`
- [ ] `src/components/pageTab/chrome-tab-bg.vue`
- [ ] `src/components/pageTab/index.vue`
- [ ] `src/components/pickerEnv/store.js` → `src/components/pickerEnv/store.ts`（明确 `currentEnv` 导出类型供 `src/services/axios/index.ts` 使用）
- [ ] `src/components/pickerEnv/index.vue`

## 验收标准
- [ ] `pageTab/` 与 `pickerEnv/` 下无 `.js` 文件。
- [ ] 全部 5 个 `.vue` 文件已标注 `lang="ts"`。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
