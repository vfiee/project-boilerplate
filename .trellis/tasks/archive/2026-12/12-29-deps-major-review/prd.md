# 评估与规划主版本升级

## 候选主版本依赖（来源：`pnpm outdated`）

| 包名 | 当前版本 | 最新版本 | 风险与建议 |
|---|---|---|---|
| `typescript` | `5.8.3` | `7.1.2` | **暂缓**：`@volar/typescript` 要求 `< 7` |
| `@types/node` | `22.12.0` | `26.6.12` | 与运行环境 Node 主版本对齐评估 |
| `vue-router` | `4.5.0` | `5.7.7` | 需核查 Breaking Changes 与 `RouteMeta` 类型 |
| `pinia` | `2.3.0` | `4.1.1` | 需核查 Breaking Changes 与 `defineStore` API |
| `@vueuse/core` | `12.0.0` | `15.1.0` | 需核查 `useToggle` / `useRafFn` / `usePreferredColorScheme` 等 API |
| `@iconify/vue` | `4.3.0` | `5.0.6` | 需核查 `<Icon>` props 与类型变化 |
| `unplugin-vue-components` | `0.27.5` | `32.1.0` | 需核查 `AntDesignVueResolver` 兼容性与 Vite 8 支持 |
| `rollup-plugin-visualizer` | `5.14.0` | `7.3.0` | 需核查 Rolldown/Vite 8 插件 API 兼容性 |
| `bumpp` | `9.9.0` | `12.3.0` | 仅 release 脚本使用，风险低 |
| `cross-env` | `7.0.3` | `10.1.0` | 仅 npm scripts 使用，风险低 |

## 验收标准
- [ ] 输出每项依赖的升级/暂缓结论，经用户确认后执行。
- [ ] 任何已执行的主版本升级均通过 `pnpm peers check`、`vp check`、`pnpm type-check`、`pnpm build` 与 `pnpm dev`。
