# 实施清单 — Stage 2（替换 Express 为 node-http 适配器）

- [ ] **升级 NestJS 至 `v12.x` 并安装 `@nestjs/platform-node`**：
  - 将 `@nestjs/common`、`@nestjs/core`、`@nestjs/testing` 等核心包升级到 `^12.0.0`。
  - 安装 `@nestjs/platform-node@^12.7.6`。
- [ ] 更新 `packages/common/src/bootstrap.ts` 的 `bootstrapMicroservice()` 使用 `NodeAdapter`（`@nestjs/platform-node`）。
- [ ] 逐文件改造 21 处 Express 强绑定（统一改用 `@nestjs/platform-node` / `node:http` 标准 API）。
- [ ] 移除 `@nestjs/platform-express`、`@types/express`、`body-parser`、`@types/body-parser`。
- [ ] 更新 `Gateway` / `Demo` E2E 测试，确保 `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（100%）、`pnpm test:e2e` 全部通过。

## 验证命令

```powershell
pnpm typecheck
pnpm build
pnpm test:cov
pnpm test:e2e
```
