# 实施细节 — Stage 1（精简优化生产与开发依赖）

## 执行分组与精确命令

### Group 1：移除废弃 Jest 全家桶（6 个）
```powershell
pnpm remove -w jest ts-jest @swc/jest @types/jest @golevelup/ts-jest rxjs-marbles
```

### Group 2：移除未使用 HTTP 客户端（2 个）
```powershell
pnpm remove -w @nestjs/axios axios
```

### Group 3：核查孤儿 `@types/*` 与 `rotating-file-stream`
- 逐一执行全局搜索确认零引用后再移除：
  - `@types/lodash`、`@types/uuid`、`@types/cors`、`@types/bytes`、`@types/ms`
  - `rotating-file-stream`（检查 `src/common/logger/services/logger.option.service.ts`）

### Group 4：避免误删的保留清单
- 保留 `bad-words`（动态 import）、`handlebars`、`passport`、`pino-http`、`pino-pretty`、`reflect-metadata`、`yargs`。
- 保留 `vitest`、`@vitest/coverage-v8`、`unplugin-swc`、`@nestjs/cli`、`@swc/core`、`typescript`、`eslint`、`prettier` 等工程工具。

## 验收检查

- 记录优化前后 `dependencies` 与 `devDependencies` 包数量。
- `pnpm typecheck` / `pnpm build` / `pnpm test:cov`（100%）/ `pnpm test:e2e` 全绿。
