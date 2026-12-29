# 优化项目依赖

## 1. 背景与目标

项目已完成 **TypeScript + TSX** 全量改造并切换至 **Vite+ (`vite-plus@1.12.0` / Vite 8 / Rolldown)**，但 `package.json` 仍存在：
1. **未使用的冗余依赖**（已确认 `unplugin-auto-import`、`@iconify/utils` 零引用）。
2. **Peer 依赖告警**：`vite-plugin-vue-devtools@7.7.2` 仅声明支持 `vite@^6`，在 `vite@8.4.5000` 下触发 4 条 `unmet peer vite` 告警。
3. **可安全升级的补丁/次版本依赖**（如 `vue`、`dayjs`、`defu`、`colord`、`lodash-es`、`axios`、`@simonwep/pickr`、`less`、`vite-plugin-progress`、`vue-tsc`）。
4. **需评估兼容性的主版本依赖**（如 `vue-router` 4→5、`pinia` 2→4、`@vueuse/core` 12→15、`@iconify/vue` 4→5、`unplugin-vue-components` 0.27→32、`rollup-plugin-visualizer` 5→7、`bumpp` 9→12、`cross-env` 7→10、`typescript` 5→7）。

目标：在不破坏现有功能、类型检查与构建的前提下，精简依赖体积、消除 peer 告警、安全升级并明确主版本升级策略。

## 2. 子任务拆分

| 序号 | 子任务目录 | 范围 | 前置依赖 |
|---:|---|---|---|
| 1 | `12-29-deps-cleanup` | 移除 `unplugin-auto-import`、`@iconify/utils` 等未使用依赖并核查全量包引用 | 无 |
| 2 | `12-29-deps-fix-peers` | 升级 `vite-plugin-vue-devtools` 至 `8.x`，消除 `pnpm peers check` 告警 | #1 |
| 3 | `12-29-deps-upgrade-minor` | 安全升级补丁/次版本依赖（`vue`、`axios`、`lodash-es`、`dayjs`、`colord`、`defu`、`@simonwep/pickr`、`less`、`vite-plugin-progress`、`vue-tsc`） | #2 |
| 4 | `12-29-deps-major-review` | 逐项评估主版本升级兼容性与收益，经确认后决定升级或暂缓 | #3 |

## 3. 整体验收标准

- [ ] `pnpm peers check` 输出 `No peer dependency issues found`。
- [ ] 已确认未使用的冗余依赖已清理。
- [ ] `vp check`、`pnpm type-check`、`pnpm build`、`pnpm build:test` 全部通过（退出码 0）。
- [ ] `pnpm dev` 启动并正常返回 HTTP 200。
- [ ] 暂缓升级的主版本依赖（如 `typescript` 7 等）已在 `deps-major-review` 中明确记录原因。
