# 实施清单 — Stage 3（E2E/契约测试、容器化编排、CI门禁与后端Spec）

- [ ] **测试体系（迁移至 Vitest + 100% 覆盖率门禁）**：
  - 安装 `vitest`、`@vitest/coverage-v8`、`unplugin-swc`（支持 NestJS 装饰器元数据），移除旧 `test/jest.json`。
  - 新增 `vitest.config.ts`（开启 `coverage.provider: "v8"` 与 `thresholds: { lines: 100, functions: 100, branches: 100, statements: 100 }`）与 `vitest.e2e.config.ts`。
  - 将现有 4 个单元测试文件中的 `jest.*` 替换为 `vi.*`，补全所有分支测试使 `pnpm test:cov` 达到 **100%**。
  - 新增 `test/e2e/gateway.e2e-spec.ts` 与 `test/e2e/demo-service.e2e-spec.ts`。
  - 新增 `test/contracts.spec.ts`（校验服务名、路由前缀、EventTopics 与 ContextHeaders 一致性）。
  - 在 `package.json` 更新脚本：`test`（`vitest run`）、`test:watch`（`vitest`）、`test:cov`（`vitest run --coverage`）、`test:e2e`（`vitest run --config vitest.e2e.config.ts`）、`gen:service`。
- [ ] **容器化与配置优化**：
  - 升级根 `dockerfile` 为精简参数化多阶段构建（`node:22-alpine` + `corepack` + `ARG SERVICE=gateway` + 独立 prod stage 仅拷贝 `dist` 与生产依赖 + 非 root `node` 用户 + `HEALTHCHECK`）。
  - 优化 `.dockerignore`（排除 `.git`、`node_modules`、`test`、`.trellis`、`docs`、`coverage`、`*.md`、`.env*`）。
  - 新增 `scripts/build-docker.ps1` 与 `scripts/build-docker.sh`。
  - 优化开发环境 `docker-compose.yml`（统一端口 `7002~7006`、精简无用注释、添加可选 `profiles: ["apps"]` 微服务编排）。
  - 新增 `scripts/gen-service.mjs` 新微服务脚手架生成器。
  - 新增 `scripts/migrations/template.migration.ts` 幂等迁移模板。
- [ ] **CI 与文档规范**：
  - 更新 `.github/workflows/linter.yml` 与 `.github/workflows/test.yml`（覆盖 `typecheck` / `lint` / `test:cov` / `test:e2e` / `build`）。
  - 新增 `.github/workflows/docker-build.yml`（Matrix 构建多服务最小化镜像）。
  - 填充 `.trellis/spec/backend/`（`directory-structure.md`、`error-handling.md`、`logging-guidelines.md`、`quality-guidelines.md`）。
  - 更新 `README.md`（补充 Swagger 入口说明、Docker 构建、脚手架命令）。

## 验证命令

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm build
```
