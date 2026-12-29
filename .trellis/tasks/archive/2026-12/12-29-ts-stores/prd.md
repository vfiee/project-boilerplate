# 迁移 src/stores 状态管理层

## 前置依赖
- 依赖 `12-29-ts-config`、`12-29-ts-utils`

## 文件清单（10 个 `.js` → `.ts`）
- [ ] `src/stores/index.js` → `src/stores/index.ts`（`setupStore(app: App): void`）
- [ ] `src/stores/modules/app/index.js` → `src/stores/modules/app/index.ts`
- [ ] `src/stores/modules/auth/index.js` → `src/stores/modules/auth/index.ts`
- [ ] `src/stores/modules/theme/share.js` → `src/stores/modules/theme/share.ts`
- [ ] `src/stores/modules/theme/index.js` → `src/stores/modules/theme/index.ts`
- [ ] `src/stores/modules/tab/shared.js` → `src/stores/modules/tab/shared.ts`（定义 `AppTab` 接口）
- [ ] `src/stores/modules/tab/index.js` → `src/stores/modules/tab/index.ts`
- [ ] `src/stores/modules/router/share.js` → `src/stores/modules/router/share.ts`
- [ ] `src/stores/modules/router/index.js` → `src/stores/modules/router/index.ts`
- [ ] `src/stores/modules/menu/index.js` → `src/stores/modules/menu/index.ts`（定义 `AppMenu` 接口）

## 验收标准
- [ ] `src/stores/` 下无 `.js` 文件。
- [ ] 所有 Pinia Store 状态、Getter、Action 类型完整，无隐式 `any`。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
