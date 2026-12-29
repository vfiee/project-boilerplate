# 实施计划：TS 基础设施、TSX 支持与构建配置迁移

## 1. 依赖安装
```bash
pnpm add -D typescript vue-tsc @vitejs/plugin-vue-jsx
```
- 确认 `package.json` `scripts` 新增：
  - `"type-check": "vue-tsc -b --noEmit"`
  - `"build:check": "pnpm type-check && vite build"`（可选，保留原 `build` / `build:test`）

## 2. TS 分层配置（替换 `jsconfig.json`）
- [ ] 删除 `jsconfig.json`
- [ ] 新增 `tsconfig.json`：
  - `"files": []`
  - `"references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.node.json" }]`
- [ ] 新增 `tsconfig.app.json`：
  - `compilerOptions`:
    - `"target": "ESNext"`, `"module": "ESNext"`, `"moduleResolution": "bundler"`
    - `"jsx": "preserve"`, `"jsxImportSource": "vue"`（**TSX 支持核心**）
    - `"strict": true`, `"skipLibCheck": true`, `"isolatedModules": true`, `"noEmit": true`
    - `"allowJs": true`（仅过渡期开启，`12-29-ts-final-verify` 中关闭）
    - `"resolveJsonModule": true`, `"esModuleInterop": true`
    - `"paths": { "@/*": ["./src/*"], "~/*": ["./*"] }`
  - `"include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue", "src/typings/**/*.d.ts"]`
  - `"exclude": ["node_modules", "dist"]`
- [ ] 新增 `tsconfig.node.json`：
  - `"target": "ESNext"`, `"module": "ESNext"`, `"moduleResolution": "bundler"`
  - `"types": ["node"]`, `"skipLibCheck": true`, `"noEmit": true`
  - `"include": ["vite.config.ts", "uno.config.ts", "build/**/*.ts"]`

## 3. 全局类型声明（`src/typings/`）
- [ ] 新增 `src/typings/env.d.ts`：
  - `/// <reference types="vite/client" />`
  - `interface ImportMetaEnv`：声明 `readonly APP_ENV?: string`、`readonly VITE_BASE_URL?: string`（按实际 `.env` / 代码引用补充）
  - `interface ImportMeta { readonly env: ImportMetaEnv }`
- [ ] 新增 `src/typings/global.d.ts`：
  - `declare const BUILD_TIME: string`
  - 预留 `declare module 'vue-router'` 与 `declare module 'axios'` 扩展位置（在对应子任务中完善）
- [ ] 检查现有 `src/typings/components.d.ts` 是否与 `vue-tsc` 兼容

## 4. 构建与入口文件迁移（8 个 `.js` → `.ts`）
- [ ] `git mv build/config/time.js build/config/time.ts` — 补齐 `getBuildTime(): string`
- [ ] `git mv build/config/index.js build/config/index.ts` — 统一导出类型与方法
- [ ] `git mv build/plugins/html.js build/plugins/html.ts` — 参数 `buildTime: string`，返回值 `Plugin`（来自 `vite`）
- [ ] `git mv build/plugins/index.js build/plugins/index.ts`：
  - 导入 `vueJsx` from `'@vitejs/plugin-vue-jsx'` 并加入 `plugins` 数组
  - 参数 `(viteEnv: Record<string, string>, buildTime: string): PluginOption[]`
- [ ] `git mv build/index.js build/index.ts` — 统一 barrel 导出
- [ ] `git mv vite.config.js vite.config.ts`：
  - 处理 `viteEnv.PROD`（`loadEnv` 返回 `Record<string, string>`，注意 `PROD` 为布尔/字符串语义）
  - 检查 `rollup-plugin-visualizer` 插件类型兼容性
- [ ] `git mv uno.config.js uno.config.ts`：
  - 为 `themeVars` 导入提供兼容类型（`src/config/theme/vars` 过渡期支持 `.js` 或提前迁移类型）
- [ ] `git mv src/main.js src/main.ts`：
  - 保持 `setupApp()` 异步启动顺序：`setupLoading → setupNProgress → setupDayjs → createApp → setupStore → await setupRouter → setupAppUpdate → mount`
- [ ] 更新 `index.html`：`<script type="module" src="/src/main.js"></script>` → `<script type="module" src="/src/main.ts"></script>`

## 5. 验证与回滚点
```bash
pnpm type-check   # 检查 tsconfig.node.json 与基础声明无报错
pnpm build        # 验证 Vite + vueJsx + UnoCSS 构建成功
```
- **回滚点**：本任务单独作为第 1 个 commit 提交；若 `vite.config.ts` / `uno.config.ts` 加载异常，可直接回退该 commit。
