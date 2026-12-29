# `@boilerplate/core`

统一的 NestJS 开发基座包（由原 `@boilerplate/common` 与 `@boilerplate/nest-kit` 合并而来）。

## 模块划分

- `bootstrap/`: 微服务启动器与环境变量校验
- `event-bus/`: RabbitMQ / Log 异步事件总线（原 `common/messaging`）
- `http/`: 全局异常过滤器、`InternalKeyGuard`、`ServiceClient`
- `i18n/`: 基于 `nestjs-i18n` 的多语言底座（默认 `zh-cn`）
- `observability/`: Prometheus 指标注册表
- `resilience/`: 分布式锁与幂等性
- `utils/`: 通用纯函数工具
- `doc/`、`file/`、`helper/`、`logger/`、`message/`、`pagination/`、`request/`、`response/`: 统一业务开发工作流套件
