# `@boilerplate/common`

轻量微服务公共底座（**5 / 5 服务依赖**），统一封装启动引导、国际化、HTTP 通信、事件总线、观测指标与弹性原语。

## 目录结构

```text
src/
├── index.ts                       # 唯一导出入口
├── bootstrap/
│   ├── bootstrap.ts               # bootstrapMicroservice / createTraceIdMiddleware
│   └── env.ts                     # validateRequiredEnv
├── http/
│   ├── exception-filter.ts        # GlobalHttpExceptionFilter（日志保留原文，生产 5xx 响应脱敏）
│   ├── internal-key.guard.ts      # InternalKeyGuard / safeCompareSecret（SHA-256 常量时间比较）
│   └── service-client.ts          # ServiceClient（指数退避重试 / traceId / lang / 204）
├── i18n/
│   ├── i18n.ts                    # CommonI18nModule（nestjs-i18n）/ resolveLanguage / translateCommon
│   └── languages/
│       ├── en/common.json
│       └── zh-cn/common.json      # 默认语言
├── messaging/
│   └── event-bus.ts               # EventBusModule / LogEventBus / RabbitMqEventBus / createAmqpEventTransport
├── observability/
│   └── metrics.ts                 # MetricsRegistry / renderPrometheusMetrics
├── resilience/
│   ├── distributed-lock.ts        # InMemoryDistributedLock / RedisDistributedLock
│   └── idempotency.ts             # 原子 InMemoryIdempotencyStore / RedisIdempotencyStore
└── utils/
    └── utils.ts                   # generateTraceId / normalizeBaseUrl / maskSecret / ensureArray
```

## 使用示例

```ts
import {
	CommonI18nModule,
	ServiceClient,
	bootstrapMicroservice
} from "@boilerplate/common"
import { SERVICE_NAMES } from "@boilerplate/contracts"

await bootstrapMicroservice(AppModule, {
	serviceName: SERVICE_NAMES.DEMO,
	port: 7006
})

const infra = new ServiceClient(
	process.env.INFRA_SERVICE_URL || "http://127.0.0.1:7005"
)
await infra.request("/infra/storage/presign-put", {
	method: "POST",
	lang: "zh-cn",
	retries: 2,
	body: { key: "avatars/u1.png", size: 1024, contentType: "image/png" }
})
```

## 规范约束

- 仅收纳绝大多数服务都会依赖的轻量能力，**禁止**引入 Mongoose、`@aws-sdk/*`、`nodemailer` 等重型 SDK。
- 所有多语言词条统一维护在 `src/i18n/languages/{zh-cn,en}/*.json`，禁止硬编码在 `.ts` 中。
- 外部统一从 `@boilerplate/common` 根入口导入。
