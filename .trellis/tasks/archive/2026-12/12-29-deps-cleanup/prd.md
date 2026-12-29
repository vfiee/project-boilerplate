# 清理未使用与冗余依赖

## 已确认零引用依赖
- [ ] `@iconify/utils` (`^2.3.0`) — 全仓扫描 0 引用
- [x] `unplugin-auto-import` (`^0.18.6`) — **保留并已配置**（自动导入 `vue`、`vue-router`、`pinia`、`@vueuse/core`，生成 `src/typings/auto-imports.d.ts`）

## 待复核依赖
- [ ] `defu`（检查 `src/config/theme/index.ts` 是否仍需使用）
- [ ] `colord`（确认是否仅在 `utils/color` 中使用）
- [ ] `cross-env`（确认 Windows 脚本兼容需求，或改用 Vite+ 内置/Node env）
- [ ] `@types/lodash-es`、`@types/nprogress`（确认版本与主包一致）

## 验收标准
- [ ] 移除零引用依赖并更新 `pnpm-lock.yaml`。
- [ ] `vp check`、`pnpm type-check`、`pnpm build` 均通过。
