# 将项目全量改造为 TypeScript 并支持 TSX

## 1. 背景与目标

当前仓库 `project-boilerplate`（`vue-pc` 分支）是一个基于 Vue 3.5 + Vite 6 + Pinia + Vue Router 4 + Ant Design Vue 4 + UnoCSS 的前端项目，目前源码全部为 JavaScript（含 `jsconfig.json`）。

本次改造目标：
1. 将项目全量改造为 **TypeScript** 项目（`strict: true` 零错误）。
2. 原生支持 **TSX**（支持 `.tsx` 文件与 `<script setup lang="tsx">` / `<script lang="tsx">`）。
3. **每一个源文件都要迁移为 TS**（全量覆盖 **55 个 `.js` 文件** 与 **54 个 `.vue` 文件**，并在验收阶段核查 `prettier.config.mjs`）。

## 2. 18 个独立子任务总览（每项 2–10 个文件）

| 序号 | 子任务目录 | 标题 | 文件统计 | 前置依赖 |
|---:|---|---|---|---|
| 1 | `12-29-ts-infra-and-tsx` | TS 基础设施、TSX 支持与构建配置迁移 | 8 `.js` + 配置 | 无 |
| 2 | `12-29-ts-config` | 迁移 `src/config` 配置层 | 6 `.js` | #1 |
| 3 | `12-29-ts-utils` | 迁移 `src/utils` 工具层 | 4 `.js` | #1 |
| 4 | `12-29-ts-hooks` | 迁移 `src/hooks` 组合式函数层 | 6 `.js` | #1 |
| 5 | `12-29-ts-plugins` | 迁移 `src/plugins` 插件层 | 5 `.js` | #1 |
| 6 | `12-29-ts-services` | 迁移 `src/services` 请求层 | 2 `.js` | #1, #2, #9 |
| 7 | `12-29-ts-stores` | 迁移 `src/stores` 状态管理层 | 10 `.js` | #2, #3 |
| 8 | `12-29-ts-router` | 迁移 `src/router` 路由与守卫层 | 8 `.js` | #7 |
| 9 | `12-29-ts-components-tab-env` | 迁移 `pageTab` 与 `pickerEnv` 组件 | 2 `.js` + 5 `.vue` | #2, #3 |
| 10 | `12-29-ts-components-common` | 迁移 `App.vue` 与通用基础组件 | 8 `.vue` | #7 |
| 11 | `12-29-ts-layouts-core` | 迁移 Layouts 核心骨架与 `admin` | 2 `.js` + 6 `.vue` | #7, #8 |
| 12 | `12-29-ts-layouts-header-sider` | 迁移 Layouts Header/Logo/Sider | 6 `.vue` | #7, #8 |
| 13 | `12-29-ts-layouts-menu` | 迁移 Layouts Global Menu | 1 `.js` + 7 `.vue` | #7, #8 |
| 14 | `12-29-ts-layouts-tab` | 迁移 Layouts Global Tab | 3 `.vue` | #7, #8, #9 |
| 15 | `12-29-ts-layouts-theme-drawer` | 迁移 Layouts Theme Drawer | 8 `.vue` | #7, #10 |
| 16 | `12-29-ts-views-pages` | 迁移 Views 异常页/首页/iframe | 5 `.vue` | #8, #10 |
| 17 | `12-29-ts-views-login` | 迁移 Views 登录模块 | 1 `.js` + 6 `.vue` | #4, #7, #8 |
| 18 | `12-29-ts-final-verify` | 全量验收、残留检查与规范更新 | 全量验收 | #1–#17 |

> 文件总数核对：
> - **`.js`**: 8 + 6 + 4 + 6 + 5 + 2 + 10 + 8 + 2 + 0 + 2 + 0 + 1 + 0 + 0 + 0 + 1 = **55** ✅
> - **`.vue`**: 0 + 0 + 0 + 0 + 0 + 0 + 0 + 0 + 5 + 8 + 6 + 6 + 7 + 3 + 8 + 5 + 6 = **54** ✅

## 3. 跨任务整体验收标准

- [ ] `src/`、`build/` 及项目根目录中不再存在 `.js` 源码文件（`prettier.config.mjs` 在 #18 给出明确结论）。
- [ ] 项目中所有 54 个 `.vue` 文件均已添加 `lang="ts"`（或 `lang="tsx"`）并通过 `vue-tsc` 检查。
- [ ] TSX 支持已就绪并完成冒烟验证。
- [ ] `tsconfig.app.json` 关闭 `allowJs` 且开启 `strict: true`。
- [ ] `pnpm type-check`、`pnpm build`、`pnpm build:test` 均零错误通过。
- [ ] `.trellis/spec/frontend/` 已同步更新 TypeScript 与 TSX 规范。
