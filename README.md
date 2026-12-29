# vue-project (project-boilerplate / vue-pc)

基于 **Vue 3.5 + TypeScript + TSX + Vite+ (Vite 8 / Rolldown) + Ant Design Vue 4 + UnoCSS** 的后台管理项目模板。

## 技术栈

| 分类 | 技术 / 库 | 版本 |
| --- | --- | --- |
| 核心框架 | `vue` | `3.5.48` |
| 路由 / 状态 | `vue-router` / `pinia` | `^5.7.7` / `^4.1.1` |
| UI / 图标 | `ant-design-vue` / `@iconify/vue` | `^4.2.6` / `^5.0.6` |
| 工具库 | `es-toolkit`（`es-toolkit/compat`）、`@vueuse/core`、`dayjs`、`colord`、`defu`、`axios`、`nprogress` | 最新稳定版 |
| 语言 | `typescript`（严格模式 + TSX）、`vue-tsc` | `~5.8.3` / `~3.4.5` |
| 工程化 | `vite-plus`（`vp` CLI：Vite 8 + Rolldown + Oxlint + Oxfmt + Git Hooks） | `^1.12.0` |
| 样式 | `unocss` + `less` | `66.15.0` / `4.9.1` |
| 自动导入 | `unplugin-auto-import` + `unplugin-vue-components` | `^21.1.0` / `^32.1.0` |

## 特性亮点

- **全量 TypeScript + TSX 支持**：`tsconfig.app.json` 与 `tsconfig.node.json` 均启用 `strict: true` 与 `allowJs: false`，通过 `@vitejs/plugin-vue-jsx` 支持 `.tsx` 与 `<script setup lang="tsx">`。
- **Vite+ 统一工具链**：开发、构建、Lint（Oxlint）、格式化（Oxfmt）及提交前钩子（`vp staged`）均集中配置在 `vite.config.ts`。
- **按需自动导入**：
  - `unplugin-auto-import` 自动导入 `vue`、`vue-router`、`pinia`、`@vueuse/core` 并生成 `src/typings/auto-imports.d.ts`。
  - `unplugin-vue-components` 自动按需导入 `ant-design-vue` 与 `RouterLink`/`RouterView` 并生成 `src/typings/components.d.ts`。
- **跨编辑器 / 跨平台统一格式**：内置 `.gitattributes`（全局 LF）、`.editorconfig`、`.vscode/settings.json` 与 `.vscode/extensions.json`，配合 `vp hooks` 提交前自动执行 `vp check --fix`，避免换行符和缩进差异引起的 Git 冲突。
- **清爽的开发体验**：默认不自动打开浏览器（`server.open: false`）与构建分析页（`visualizer.open: false`）。

## 目录结构

```text
├── build/                 # Vite 插件与构建配置（TS）
│   ├── config/            # 构建时间等配置
│   └── plugins/           # 插件注册（Vue / Vue JSX / UnoCSS / AutoImport / Components / Html / Devtools）
├── public/                # 静态资源
├── src/
│   ├── assets/            # 样式、图片与 SVG 资源
│   ├── components/        # 通用业务与 UI 组件（含 pageTab、pickerEnv、colorPicker 等）
│   ├── config/            # 常量、正则、环境变量与主题配置
│   ├── hooks/             # 组合式函数（boolean、captcha、countDown、form、loading）
│   ├── layouts/           # 布局系统（base / blank / admin / header / sider / menu / tab / theme-drawer）
│   ├── plugins/           # 应用插件（dayjs、loading、nprogress、update）
│   ├── router/            # 路由与导航守卫
│   ├── services/          # Axios 请求封装
│   ├── stores/            # Pinia 状态管理（app、auth、menu、router、tab、theme）
│   ├── typings/           # 全局与自动生成的类型声明（env / global / router / axios / auto-imports / components）
│   ├── utils/             # 工具函数（color、dom、storage）
│   ├── views/             # 页面视图（home、login、iframe、exception）
│   ├── App.vue            # 根组件
│   └── main.ts            # 应用入口
├── .editorconfig          # 跨编辑器格式规范
├── .gitattributes         # 强制 LF 换行符与二进制文件策略
├── .vscode/               # 共享 VS Code 配置与推荐扩展
├── tsconfig.json          # TS Project References 入口
├── tsconfig.app.json      # 前端源码 TS/TSX 配置
├── tsconfig.node.json     # 构建配置 TS 配置
├── uno.config.ts          # UnoCSS 配置
└── vite.config.ts         # Vite+ 统一配置（Vite / fmt / lint / staged）
```

## 快速开始

建议使用 `pnpm`（`pnpm install` 会自动执行 `prepare` 安装 `.vite-hooks/_` 提交钩子）：

```bash
pnpm install
pnpm dev
```

默认开发地址：`http://localhost:4433/`（测试环境 `APP_ENV=test`，不会自动打开浏览器）。

## 常用脚本

| 命令              | 说明                                               |
| ----------------- | -------------------------------------------------- |
| `pnpm dev`        | 启动开发服务器（`cross-env APP_ENV=test vp dev`）  |
| `pnpm build`      | 生产构建（`vp build`）                             |
| `pnpm build:test` | 测试环境构建（`cross-env APP_ENV=test vp build`）  |
| `pnpm preview`    | 预览构建产物（`vp preview`）                       |
| `pnpm type-check` | 全量严格类型检查（`vue-tsc -b --noEmit`）          |
| `pnpm lint`       | 运行 Oxlint 代码校验（`vp lint`）                  |
| `pnpm fmt`        | 运行 Oxfmt 格式化全仓库（`vp fmt`）                |
| `pnpm fmt:check`  | 检查格式一致性（`vp fmt --check`）                 |
| `pnpm check`      | 同时执行格式与 Lint 校验（`vp check`）             |
| `pnpm check:fix`  | 自动修复格式与可修复 Lint 问题（`vp check --fix`） |
| `pnpm release`    | 版本发布（`bumpp -y --all`）                       |

## 注意事项

- **工具函数库**：项目已使用 `es-toolkit/compat` 替换 `lodash-es`，新增代码请直接从 `es-toolkit` 或 `es-toolkit/compat` 导入。
- **TypeScript 版本**：当前保持 `typescript ~5.8.3`，因为 `@volar/typescript` 要求 `typescript < 7`。
- **UnoCSS 加载**：`build/plugins/index.ts` 中通过 `unocss({ ...unoConfig, configFile: false })` 内联传入配置，规避 Windows + Node ESM loader 路径协议问题。
- **提交前校验**：`vp hooks` 已启用，每次 `git commit` 会自动对暂存文件执行 `vp check --fix`。
- **推荐 IDE 插件**：`Vue.volar`、`oxc.oxc-vscode`、`editorconfig.editorconfig`（见 `.vscode/extensions.json`）。
