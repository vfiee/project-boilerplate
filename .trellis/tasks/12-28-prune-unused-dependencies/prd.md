# 精简优化生产与开发依赖

> 父任务：`12-28-deps-and-http-adapter` | **Stage 1**

## 审计发现的可精简清单

### A. 可立即移除的废弃开发依赖（已迁移至 Vitest）
- `jest`
- `ts-jest`
- `@swc/jest`
- `@types/jest`
- `@golevelup/ts-jest`
- `rxjs-marbles`

### B. 需审计引用后精简的依赖（按需移除）
- **生产依赖候选**：
  - `@aws-sdk/client-pinpoint`、`@aws-sdk/client-ses`（`sms` 已删，仅旧 `src/modules/aws` 残留）
  - `body-parser`、`compression`、`response-time`、`@nestjs/platform-express`（随 Stage 2 替换 Express 一并处理）
  - `xlsx`、`bad-words`、`case`、`crypto-js`、`@faker-js/faker`（生产包中若仅用于 DTO 示例/脚本，应移入 `devDependencies` 或移除）
  - `nestjs-command` / `yargs`（确认仅迁移命令使用）
- **开发依赖候选**：
  - `@types/express`、`@types/body-parser`、`@types/compression`、`@types/response-time`、`@types/multer`（随 Stage 2 处理）
  - `@types/uuid`、`@types/lodash`、`@types/ms`、`@types/bytes`、`@types/cors`、`@types/crypto-js`、`@types/bad-words`（核查实际 import 后移除孤儿类型包）
  - `ts-prune`、`stop-only`、`cspell`、`bumpp`、`@swc/cli`（保留必要工程工具，剔除未使用包）

## 验收标准

- [ ] 所有已废弃 Jest 相关 devDependencies 移除完毕，且 `pnpm-lock.yaml` 干净同步。
- [ ] 使用静态扫描逐一确认每个被移除包在 `src/`、`apps/`、`packages/`、`test/`、`scripts/` 中 **0 引用**。
- [ ] 仅用于开发/示例的包不再混入 `dependencies`（降低 Docker 生产镜像体积）。
- [ ] `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（100% 门禁）、`pnpm test:e2e` 全部通过。
