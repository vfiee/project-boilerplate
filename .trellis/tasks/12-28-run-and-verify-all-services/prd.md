# 将整个项目端到端跑通并修复运行时错误

## 目标

实际启动开发环境依赖（MongoDB 副本集、Redis、RabbitMQ、JWKS Server）及全部 5 个微服务（`7002~7006`），逐个进行 HTTP 冒烟验证；遇到任何启动/依赖/运行时错误立即定位并修复，直到整个项目完全跑通。

## 验收标准

- [ ] `docker compose up -d` 全部基础中间件健康就绪（MongoDB 副本集、Redis、RabbitMQ、JWKS Server）。
- [ ] `gateway`（`7002`）启动并响应 `GET /health/live` & `GET /health/ready`。
- [ ] `audit-service`（`7004`）启动并响应 `GET /audit/health` & `GET /audit/records`。
- [ ] `infra-service`（`7005`）启动并响应 `GET /infra/health`。
- [ ] `demo-service`（`7006`）启动并响应 `GET /demo/health` & `GET /demo/ping-event`。
- [ ] `identity-service`（`7003`）启动并连接 MongoDB/Redis，健康检查可用。
- [ ] 所有修复均通过 `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（100%）、`pnpm test:e2e`。
