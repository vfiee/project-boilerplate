# `@boilerplate/core`

统一的 NestJS 开发基座包，提供开箱即用的微服务启动、鉴权、校验、可观测性、多语言与响应封装能力。

## 模块划分

- `bootstrap/`: 微服务启动器与环境变量校验（`validateRequiredEnv`、`validateEnvWithZod`）
- `doc/`: Swagger / OpenAPI 装饰器组合
- `event-bus/`: RabbitMQ / Log 异步事件总线
- `file/`: 上传校验（Zod）、Pipe 与 Excel/CSV 工具
- `helper/`: 通用工具（纯函数 `utils.ts` 与 array/date/encryption/hash/number/string 服务）
- `http/`: 统一鉴权修饰器（`@Public` / `@OptionalAuth` / `@RequireAdmin`）、全局 `GatewayAuthModule`、`InternalKeyGuard`、`GlobalHttpExceptionFilter`、`ServiceClient`、Zod 校验与参数装饰器（`ZodValidationPipe`、`@ZodBody` / `@ZodQuery` / `@ZodParams` / `@ZodParam` / `@ZodFile` / `@ZodFiles` / `@ZodHeaders`、`zodToOpenApiSchema`）
- `i18n/`: 基于 `nestjs-i18n` 的统一多语言入口（`CommonI18nModule`、`MessageModule`、`MessageService`，默认 `zh-cn`）
- `observability/`: Prometheus 指标注册表与 Pino 日志配置（`logger/`）
- `pagination/`: 分页查询装饰器、Pipe 与服务
- `request/`: 全局请求超时拦截器与 `RequestModule`（默认挂载全局 `ZodValidationPipe`）
- `resilience/`: 分布式锁与幂等性
- `response/`: `@Response`、`@ResponsePaging`（支持可选 Zod `schema` 自动脱敏与校验）、`@ResponseFileExcel`
