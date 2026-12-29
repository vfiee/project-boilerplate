# 全量验收、残留检查与规范更新

## 前置依赖
- 依赖父任务 `12-29-migrate-to-typescript` 下前 17 个子任务全部完成。

## 目标与范围
1. 关闭 `tsconfig.app.json` 中的 `allowJs`，确认 `"strict": true`。
2. 全量扫描确认无残留 `.js` 文件，且所有 `.vue` 文件均含 `lang="ts"` 或 `lang="tsx"`。
3. 核查 `prettier.config.mjs`（ESM 文件中混用 `module.exports = require(...)`）。
4. 执行 TSX 冒烟测试（`.tsx` 与 `<script setup lang="tsx">`）。
5. 完整执行 `pnpm type-check`、`pnpm build`、`pnpm build:test`。
6. 更新 `.trellis/spec/frontend/`（`type-safety.md`、`component-guidelines.md`、`quality-guidelines.md`）。

## 验收标准
- [ ] `src/`、`build/`、根目录中 `.js` 源码文件数量为 **0**。
- [ ] 含 `<script>` 块的 `.vue` 文件中未标注 `lang="ts"` / `lang="tsx"` 的数量为 **0**。
- [ ] `tsconfig.app.json` 中 `"allowJs": false`（或已移除）且 `"strict": true`。
- [ ] `pnpm type-check`、`pnpm build`、`pnpm build:test` 均退出码为 **0**。
- [ ] TSX 编译与类型检查验证通过。
- [ ] `.trellis/spec/frontend/` 已更新。
