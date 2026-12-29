# 修复 Vite 8 peer 依赖告警

## 当前告警（`pnpm peers check`）
全部 4 条告警均来自 `vite-plugin-vue-devtools@7.7.2` 及其子依赖（仅声明支持 `vite@^6`）：
- `vite-plugin-vue-devtools@7.7.2`
- `vite-plugin-inspect@0.8.9`
- `vite-plugin-vue-inspector@5.3.1`
- `vite-hot-client@0.2.4`

## 改造清单
- [ ] 升级 `vite-plugin-vue-devtools` 至 `^8.2.1`
- [ ] 运行 `pnpm peers check` 验证无剩余告警
- [ ] 验证 `vp dev` 中 Vue DevTools 正常加载、`vp build` 正常完成

## 验收标准
- [ ] `pnpm peers check` 输出 `No peer dependency issues found`。
- [ ] `vp check`、`pnpm type-check`、`pnpm build`、`pnpm dev` 均通过。
