# 架构建议与避坑指南 — Stage 1（启动工厂、代理与通信/安全底座）

## 设计核心

- 所有微服务统一通过 `bootstrapMicroservice()` 启动，杜绝 5 份重复的 `main.ts` 样板代码（对齐参考项目的 `AddServiceDefaults()` 思想）。
- Gateway **只做流量入口与身份校验**（不引 Mongoose、不写业务），端口 `7002` 对外暴露，下游 `7003~7006` 走内网。
- 健康检查强拆为 **`/health/live`**（只返回 `200`，绝不查 DB，防容器误杀重启）和 **`/health/ready`**（检查 MongoDB/Redis/RabbitMQ）。

## 关键避坑清单

1. **代理路径剥离与 Body 解析冲突**：若在 Gateway 全局先挂 `express.json()`，会导致反向代理 POST/PUT 请求体被消费、下游挂起超时。代理路由必须跳过 body parser 或使用流式透传。
2. **绕过网关伪造身份头**：下游绝不能直接信任客户端传来的 `x-user-id` / `x-user-roles`。必须在下游用 `InternalKeyGuard` 强制校验 Gateway 注入的 `x-internal-key`（生产必填，本地开发可配）。
3. **RabbitMQ 毒消息死循环**：消费端失败绝不能无限 `requeue`，必须约定重试上限 + DLX 死信队列（`<queue>.dlq`）。
4. **优雅停机信号**：统一开启 `app.enableShutdownHooks()`，避免发版 `SIGTERM` 直接砍断在途请求。

## 验证重点

- 未带 Token 访问受保护路由 → `401`
- 带无效 `x-internal-key` 访问下游 → `403`
- 全链路 `x-trace-id` 贯通到响应头和 `IEventEnvelope`
