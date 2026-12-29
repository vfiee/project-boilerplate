# 迁移 src/router 路由与守卫层

## 前置依赖
- 依赖 `12-29-ts-stores`

## 文件清单（8 个 `.js` → `.ts`）
- [ ] `src/router/modules/home/index.js` → `src/router/modules/home/index.ts`
- [ ] `src/router/modules/document/index.js` → `src/router/modules/document/index.ts`
- [ ] `src/router/modules/index.js` → `src/router/modules/index.ts`
- [ ] `src/router/guard/progress.js` → `src/router/guard/progress.ts`
- [ ] `src/router/guard/title.js` → `src/router/guard/title.ts`
- [ ] `src/router/guard/route.js` → `src/router/guard/route.ts`（修复 `router.hasRoute(routeName)` 中 `undefined` 守卫）
- [ ] `src/router/guard/index.js` → `src/router/guard/index.ts`
- [ ] `src/router/index.js` → `src/router/index.ts`

## 类型扩展
- [ ] 在 `src/typings/global.d.ts`（或 `src/typings/router.d.ts`）扩展 `vue-router` 的 `RouteMeta`（包含 `needLogin`、`roles`、`href`、`title`、`icon`、`keepAlive`、`hideInMenu` 等实际字段）

## 验收标准
- [ ] `src/router/` 下无 `.js` 文件。
- [ ] 通过 `pnpm type-check` 与 `pnpm build`。
