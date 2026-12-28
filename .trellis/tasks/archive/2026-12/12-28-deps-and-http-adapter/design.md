# 详细设计文档 — 依赖精简优化与切换 `@nestjs/platform-node`

> 官方文档依据：https://docs.nestjs.com/

## 1. 整体策略

1. **Stage 1（`12-28-prune-unused-dependencies`）**：先移除确认废弃的 Jest 全家桶与未使用的 HTTP 客户端，核查孤儿 `@types/*` 包，把基线做干净。
2. **Stage 2（`12-28-replace-express-adapter`）**：将 NestJS 核心升级到 **`v12.x`**，安装 **`@nestjs/platform-node@^12.7.6`**，切换 `bootstrapMicroservice()`、`src/main.ts` 与 E2E 测试为 **`NodeAdapter` / `NestNodeApplication`**，并卸载 `@nestjs/platform-express` 与 `@types/express`。

## 2. NestJS v12 升级包矩阵

| 包名 | 当前版本 | 目标版本 | 说明 |
|---|---|---|---|
| `@nestjs/common` | `^11.0.12` | `^12.0.0` | `@nestjs/platform-node` 必需 peer |
| `@nestjs/core` | `^11.0.12` | `^12.0.0` | `@nestjs/platform-node` 必需 peer |
| `@nestjs/testing` | `^11.0.12` | `^12.0.0` | 匹配核心主版本 |
| `@nestjs/platform-node` | — | `^12.7.6` | 新增：直跑 `node:http` 的官方适配器 |
| `@nestjs/platform-express` | `^11.0.12` | **移除** | 被 `platform-node` 替代 |
| `@types/express` | `^5.0.1` | **移除** | 与 Express 一并卸载（保留前核查类型引用） |

> 注：其余 `@nestjs/*` 包（`config` / `jwt` / `mongoose` / `passport` / `swagger` / `terminus` / `throttler` / `bullmq` / `cache-manager`）按 peer 兼容性验证，仅升级存在冲突的包。

## 3. 风险与回滚点

- **Stage 1 独立提交**：纯删除无用依赖，零行为变更。
- **Stage 2 独立提交**：`v12` 升级 + `NodeAdapter` 切换，若第三方包（如 `nestjs-i18n` / `nestjs-pino` / `@nestjs/swagger`）出现 v12 peer 或类型差异，第一时间在提交内完成兼容修复并验证构建。
- **全量门禁**：`pnpm typecheck`、`pnpm build`、`pnpm test:cov`（**100%**）、`pnpm test:e2e`。
