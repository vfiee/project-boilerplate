# TypeScript + TSX 全量改造技术设计

## 1. 架构决策

### 1.1 TS 配置方案
采用单根 `tsconfig.json` + References（`tsconfig.app.json` + `tsconfig.node.json`）或清晰分层的配置：
- `tsconfig.json`：作为入口，使用 `files: []` + `references` 指向 `tsconfig.app.json` 与 `tsconfig.node.json`（推荐，与 Vite 6 官方 Vue+TS 模板一致）。
- `tsconfig.app.json`：覆盖 `src/**/*.ts`、`src/**/*.tsx`、`src/**/*.vue`、`src/typings/**/*.d.ts`。
  - `target`: `"ESNext"`
  - `module`: `"ESNext"`
  - `moduleResolution`: `"bundler"`
  - `jsx`: `"preserve"`
  - `jsxImportSource`: `"vue"`
  - `strict`: `true`（过渡期可分步收敛，但最终验收目标为 `strict: true` 零错误）
  - `paths`: `{ "@/*": ["./src/*"], "~/*": ["./*"] }`
  - `skipLibCheck`: `true`
  - `isolatedModules`: `true`
  - `noEmit`: `true`
- `tsconfig.node.json`：覆盖 `vite.config.ts`、`uno.config.ts`、`build/**/*.ts`。
  - `moduleResolution`: `"bundler"`
  - `types`: `["node"]`
  - `allowImportingTsExtensions`: `true`（或无扩展名导入）

### 1.2 TSX 支持方案
- 安装 `@vitejs/plugin-vue-jsx`（与 Vite 6 / Vue 3.5 兼容版本）。
- 在 `build/plugins/index.ts` 中注册 `vueJsx()`。
- 在 `tsconfig.app.json` 中设置 `"jsx": "preserve"` 与 `"jsxImportSource": "vue"`，使 `.tsx` 文件与 `<script setup lang="tsx">` 都能同时被 Vite 编译和 `vue-tsc` 校验。

### 1.3 类型声明组织
统一放在 `src/typings/` 下：
- `src/typings/components.d.ts`（现有，由 `unplugin-vue-components` 自动生成）
- `src/typings/env.d.ts`：`/// <reference types="vite/client" />` 及 `ImportMetaEnv` 扩展（`VITE_*`、`APP_*`、`PROD`）
- `src/typings/global.d.ts`：全局常量 `declare const BUILD_TIME: string`、通用工具类型、路由 `RouteMeta` 模块扩展（`vue-router`）
- `src/typings/app.d.ts`（按需）：主题、布局模式、菜单项、标签页等共享领域类型

### 1.4 依赖变更
仅新增开发依赖：
- `typescript`
- `vue-tsc`
- `@vitejs/plugin-vue-jsx`

`package.json` scripts 拟新增/调整：
- `"type-check": "vue-tsc --noEmit -p tsconfig.app.json && tsc --noEmit -p tsconfig.node.json"`（或 `"type-check": "vue-tsc -b --noEmit"`）

## 2. 迁移策略与风险控制

1. **自底向上迁移**：先基础设施 → 再基础工具/配置/Hooks/服务 → 再 Stores/Router → 再 Components/Layouts/Views → 最后全量验收。
2. **文件重命名与 Git 历史**：优先使用 `git mv <old.js> <new.ts>`，保留变更追踪。
3. **无扩展名导入**：检查是否存在带 `.js` 后缀的 import 语句，统一去除扩展名或改为兼容 TS 的导入形式。
4. **Vue SFC 规范**：所有 `.vue` 文件统一使用 `<script setup lang="ts">`（如原有 `defineComponent` / 渲染函数，则使用 `<script lang="ts">` 或 `<script lang="tsx">`）。
5. **过渡期兼容性**：由于迁移过程中会有部分文件暂时是 `.js` 而引用方已是 `.ts`，可在 `ts-infra-and-tsx` 阶段临时开启 `"allowJs": true`，并在 `ts-final-verify` 阶段关闭 `"allowJs": false` 确保零残留。

## 3. 已识别的源码隐患（迁移过程中需核实处理）

1. **`src/services/axios/index.js`**：
   - `onRejected` 调用了未导入的 `closeToast()`、`showFailToast()`；
   - 响应拦截器 `const { code } = get(response, "data")` 后直接 `return data`（`data` 未定义）；
   - 请求拦截器读取 `envStore.currentEnv.value`（需与 `src/components/pickerEnv/store.js` 对齐）；
   - 使用了自定义请求配置字段 `module`、`toast`，需通过 `declare module 'axios'` 扩展 `AxiosRequestConfig`。
2. **`src/layouts/modules/admin/props.js`**：
   - 第 175 行引用了未定义的 `LAYOUT_MAX_Z_INDEX`。
3. **`src/router/guard/route.js`**：
   - `router.hasRoute(routeName)` 中 `routeName` 可能为 `undefined`，需类型守卫。
4. **`prettier.config.mjs`**：
   - 文件内使用 CJS 语法 `module.exports = require("@vyron/prettier-config")`，与 `package.json` 的 `"type": "module"` 不一致，需在验收阶段修正。

## 4. 回滚方案
- 每个子任务独立提交（按 Trellis Phase 3.4 流程）。
- 若某个子任务改造引入回归，可按对应 commit 精确回滚，不影响已完成的基础设施或前序模块。
