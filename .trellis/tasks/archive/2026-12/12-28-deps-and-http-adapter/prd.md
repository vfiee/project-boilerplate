# 依赖精简优化与 HTTP 适配器替换（去 Express）

## 目标

1. **精简优化依赖项**：移除废弃、冗余、未使用的生产依赖与开发依赖（含迁移 Vitest 后遗留的 Jest 全家桶），显著减小 `node_modules` 与镜像体积，缩短安装与构建耗时。
2. **替换 Express 适配器**：移除 `@nestjs/platform-express` 及全仓 21 处 Express 强绑定，完成向目标 HTTP 适配器的平滑迁移。

## 关键技术事实（已实测 npm 验证）

- 官方包 **`@nestjs/platform-node`**（当前最新 **`12.7.6`**）：直接运行在 `node:http` 上，无底层框架，是 NestJS 最快的 HTTP 适配器。
- 其 `peerDependencies` 要求 **`@nestjs/core: ^12.0.0`** 与 **`@nestjs/common: ^12.0.0`**（最早版本 `12.3.0`）。
- 因此 Stage 2 将同步将 `@nestjs/*` 从 `v11.x` 升级至 **`v12.x`**，并把 `@nestjs/platform-express` 替换为 **`@nestjs/platform-node`**。

## 子任务规划

| 阶段 | 目录 | 核心交付 | 依赖 |
|---|---|---|---|
| **Stage 1** | `12-28-prune-unused-dependencies` | 移除 Jest 全家桶与未用/冗余依赖，优化 `package.json` 与锁文件 | 优先执行 |
| **Stage 2** | `12-28-replace-express-adapter` | 替换 `@nestjs/platform-express` 与 21 处 Express 引用，完成全量验证 | 依赖用户确认方案 A 或 B |

## 跨子任务验收标准

- [ ] `package.json` 无废弃 Jest 包、无未使用 `@types/*` 或冗余依赖。
- [ ] 全仓源码无 `platform-express` / `express` 强绑定引用。
- [ ] `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（100% 门禁）、`pnpm test:e2e` 全部通过。
- [ ] Docker 最小化镜像可正常构建并减小体积。
