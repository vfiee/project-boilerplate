# 执行计划

按以下顺序逐个推进子任务（每个子任务独立评审 → `task.py start` → 实施 → 校验 → 提交 → 归档）：

1. **`12-29-deps-cleanup`** — 移除未使用的 `unplugin-auto-import`、`@iconify/utils`，并核查其他潜在无用依赖
2. **`12-29-deps-fix-peers`** — 升级 `vite-plugin-vue-devtools@^8`，验证 `pnpm peers check` 零告警
3. **`12-29-deps-upgrade-minor`** — 分批升级补丁/次版本依赖并逐批验证
4. **`12-29-deps-major-review`** — 输出主版本升级评估表，与用户确认后再决定具体升级项
