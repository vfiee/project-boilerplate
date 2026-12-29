# TS 基础设施、TSX 支持与构建配置迁移

## 前置依赖
- 无（本任务为父任务 `12-29-migrate-to-typescript` 的首个可执行子任务）

## 目标与范围
1. 安装开发依赖：`typescript`、`vue-tsc`、`@vitejs/plugin-vue-jsx`。
2. 在 `package.json` 中新增 `type-check` 脚本（例如 `vue-tsc -b --noEmit`）。
3. 替换 `jsconfig.json`，新增 `tsconfig.json`、`tsconfig.app.json`、`tsconfig.node.json`，启用 TSX 支持（`jsx: "preserve"`、`jsxImportSource: "vue"`），并保留 `@/*`、`~/*` 路径别名。
4. 迁移阶段可临时开启 `allowJs: true`（在 `12-29-ts-final-verify` 中关闭）。
5. 补齐 `src/typings/env.d.ts`（`vite/client` + `ImportMetaEnv`）与 `src/typings/global.d.ts`（`BUILD_TIME` 等全局声明）。
6. 在 `build/plugins/index.ts` 中注册 `vueJsx()`。
7. 将 `index.html` 中入口脚本改为 `/src/main.ts`。

## 文件清单（共 8 个 `.js` + 2 个配置文件）
- [ ] `vite.config.js` → `vite.config.ts`
- [ ] `uno.config.js` → `uno.config.ts`
- [ ] `build/index.js` → `build/index.ts`
- [ ] `build/config/index.js` → `build/config/index.ts`
- [ ] `build/config/time.js` → `build/config/time.ts`
- [ ] `build/plugins/index.js` → `build/plugins/index.ts`（注册 `vueJsx()`）
- [ ] `build/plugins/html.js` → `build/plugins/html.ts`
- [ ] `src/main.js` → `src/main.ts`
- [ ] `jsconfig.json` → 移除并替换为 `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json`
- [ ] `index.html`（`/src/main.js` → `/src/main.ts`）
- [ ] 新增 `src/typings/env.d.ts`、`src/typings/global.d.ts`

## 验收标准
- [ ] `pnpm install` 完成，依赖正确写入 `package.json` 与 `pnpm-lock.yaml`。
- [ ] 上述 8 个 `.js` 文件均已通过 `git mv` 迁移为 `.ts` 并补齐参数/返回值类型。
- [ ] `tsconfig.app.json` 正确配置 `jsx: "preserve"` 与 `jsxImportSource: "vue"`，`vueJsx()` 已启用。
- [ ] `pnpm build` 构建成功。
