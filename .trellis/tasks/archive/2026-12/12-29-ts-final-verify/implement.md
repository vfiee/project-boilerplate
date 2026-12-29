# 实施计划：全量验收、残留检查与规范更新

## 1. 严格模式收口
- [ ] 编辑 `tsconfig.app.json`：移除 `"allowJs": true`（或显式设为 `false`），确认 `"strict": true`

## 2. 零残留自动扫描（PowerShell）
- [ ] 检查无残留 `.js` 源码文件：
  ```powershell
  Get-ChildItem -Recurse -File -Include *.js | Where-Object { $_.FullName -notmatch '\\(node_modules|\.git|dist|\.trellis|\.agent)\\' }
  ```
  预期输出：**0 个文件**。
- [ ] 检查所有 `.vue` 文件 `<script` 标签是否都包含 `lang="ts"` 或 `lang="tsx"`：
  ```powershell
  Get-ChildItem -Recurse -File -Include *.vue | Where-Object { $_.FullName -notmatch '\\(node_modules|\.git|dist)\\' } | ForEach-Object { $c = Get-Content $_.FullName -Raw; if ($c -match '<script\b(?![^>]*lang=["''](ts|tsx)["''])') { $_.FullName } }
  ```
  预期输出：**0 个文件**。

## 3. `prettier.config.mjs` 核查
- [ ] 现状：`prettier.config.mjs` 使用 `module.exports = require("@vyron/prettier-config")`，与 `package.json` `"type": "module"` 不匹配（ESM 文件中混用了 CJS 语法）。
- [ ] 与用户确认后决定改为 `export { default } from '@vyron/prettier-config'`（`.mjs`）或迁移为 `prettier.config.ts`（取决于本地 Prettier 版本是否支持 TS 配置）。

## 4. TSX 冒烟测试
- [ ] 创建临时 `src/components/_tsxSmokeTest.tsx` 与/或在临时 `.vue` 中使用 `<script setup lang="tsx">`
- [ ] 运行 `pnpm type-check` 与 `pnpm build`，确认 JSX 编译与类型检查均通过
- [ ] 验证后删除临时冒烟文件（除非用户要求保留示例）

## 5. 全量校验命令
```bash
pnpm type-check
pnpm build
pnpm build:test
```
- 全部命令退出码必须为 **0**。

## 6. 规范同步
- [ ] 更新 `.trellis/spec/frontend/type-safety.md`：记录 `tsconfig` 分层、`strict: true`、禁止无意义 `any`、模块扩展位置
- [ ] 更新 `.trellis/spec/frontend/component-guidelines.md`：记录 `<script setup lang="ts">`、泛型 `defineProps/defineEmits`、TSX 使用约定
- [ ] 更新 `.trellis/spec/frontend/quality-guidelines.md`：补充 `pnpm type-check` 必检要求
