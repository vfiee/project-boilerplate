# 补齐E2E/契约测试、容器化编排、CI门禁与后端Spec

> 父任务：`12-28-production-ready-microservices` | **Stage 3（覆盖维度 6 / 7 / 8）**
> 联动任务：`00-bootstrap-guidelines`

## 目标

完善模板的测试门禁、容器化部署编排与开发者治理体系，做到“能跑、能测、能打包、能规范扩展”。

## 验收标准

- [ ] 单元测试与 E2E 测试统一迁移至 **Vitest**（`vitest.config.ts`、`vitest.e2e.config.ts`，替换 Jest 配置与脚本），并在 `vitest.config.ts` 配置 **100% 覆盖率门禁**（`lines` / `functions` / `branches` / `statements` 全 100%），核心重构范围覆盖率实测达到 **100%**。
- [ ] 新增 `test/e2e/gateway.e2e-spec.ts` 与 `test/e2e/demo-service.e2e-spec.ts`（`supertest` + Vitest）。
- [ ] 新增契约兼容性测试（校验 `GATEWAY_ROUTES`、`SERVICE_NAMES`、`EVENT_TOPICS` 与 `CONTEXT_HEADERS` 一致性）。
- [ ] 升级参数化多阶段精简 `Dockerfile`（`node:22-alpine`、`--build-arg SERVICE=<name>`、仅保留 prod 依赖与构建产物、非 root `node` 用户运行、镜像最小化），优化 `.dockerignore`，新增 `scripts/build-docker.ps1` / `scripts/build-docker.sh`。
- [ ] 优化开发环境 `docker-compose.yml`（统一端口 `7002~7006`、精简配置、完善 healthcheck 与可选 `--profile apps` 全栈编排）。
- [ ] 更新 `.github/workflows/linter.yml`、`test.yml` 并新增 `docker-build.yml`（覆盖 `typecheck` / `lint` / `test:cov` 100% / `test:e2e` / `build` / 多服务镜像构建）。
- [ ] 新增 `scripts/gen-service.mjs`（`pnpm gen:service <name>` 一键基于 `demo-service` 生成新微服务）。
- [ ] 新增幂等数据库索引/迁移脚本模板 `scripts/migrations/template.migration.ts`。
- [ ] 填充 `.trellis/spec/backend/` 核心规范（联动收尾 `00-bootstrap-guidelines`），并更新 `README.md`（补充 API 文档聚合入口与完整命令速查）。
