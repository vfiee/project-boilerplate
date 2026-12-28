# 实施清单 — Stage 1（精简优化生产与开发依赖）

- [ ] 移除废弃的 Jest 全家桶 devDependencies：
  - `pnpm remove jest ts-jest @swc/jest @types/jest @golevelup/ts-jest rxjs-marbles`
- [ ] 运行静态依赖使用审计（覆盖 `src/`、`apps/`、`packages/`、`test/`、`scripts/`）：
  - 找出未被 import 的生产依赖与孤儿 `@types/*` 包。
  - 将仅在构建/示例/测试使用的包（如 `@faker-js/faker`）评估移至 `devDependencies`。
- [ ] 同步清理 `src/` 中阻碍精简 `@aws-sdk/client-pinpoint` 与 `@aws-sdk/client-ses` 的旧残留引用。
- [ ] 更新 `pnpm-lock.yaml`，记录优化前后的 `dependencies` / `devDependencies` 数量对比。

## 验证命令

```powershell
pnpm typecheck
pnpm build
pnpm test:cov
pnpm test:e2e
```
