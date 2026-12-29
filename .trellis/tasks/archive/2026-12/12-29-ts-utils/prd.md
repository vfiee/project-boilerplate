# 迁移 src/utils 工具层

## 前置依赖
- 依赖 `12-29-ts-infra-and-tsx`

## 文件清单（4 个 `.js` → `.ts`）
- [ ] `src/utils/color/index.js` → `src/utils/color/index.ts`（`colord` 参数与返回类型）
- [ ] `src/utils/dom/index.js` → `src/utils/dom/index.ts`（DOM Element / Window 与空值处理）
- [ ] `src/utils/storage/index.js` → `src/utils/storage/index.ts`（泛型 `<T = unknown>` 封装）
- [ ] `src/utils/index.js` → `src/utils/index.ts`

## 验收标准
- [ ] `src/utils/` 下无 `.js` 文件。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
