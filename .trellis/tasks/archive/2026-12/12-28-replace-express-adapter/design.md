# 详细改造设计 — 切换 `@nestjs/platform-node`（`NodeAdapter`）

> 官方文档依据：https://docs.nestjs.com/

## 1. 标准用法模板

### A. 统一启动工厂 `packages/common/src/bootstrap.ts`
```ts
import { NestFactory } from "@nestjs/core"
import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"

const app = await NestFactory.create<NestNodeApplication>(
	rootModule,
	new NodeAdapter(),
	{ abortOnError: true }
)
```

### B. 单体/身份服务入口 `src/main.ts`
```ts
import { NestFactory } from "@nestjs/core"
import { NestNodeApplication, NodeAdapter } from "@nestjs/platform-node"

const app = await NestFactory.create<NestNodeApplication>(
	AppModule,
	new NodeAdapter(),
	{ abortOnError: true, bufferLogs: false }
)
```

### C. E2E 测试（`test/e2e/*.e2e-spec.ts`）
```ts
app = moduleFixture.createNestApplication<NestNodeApplication>(
	new NodeAdapter()
)
```

## 2. 21 处 Express 引用改造策略

因为 **`NodeAdapter` 内置 Express 风格 req/res helper**，改造以“替换导入来源 + 去除 Express 强类型依赖”为主，无需重写业务逻辑：

| 分类 | 文件数 | 文件 | 改造策略 |
|---|---|---|---|
| **入口 & 工厂** | 2 | `src/main.ts`、`packages/common/src/bootstrap.ts` | 切换 `NodeAdapter` + `NestNodeApplication` |
| **Filters** | 4 | `app.general.filter.ts`、`app.http.filter.ts`、`app.validation-import.filter.ts`、`app.validation.filter.ts` | `Request` / `Response` 类型脱钩 `express` |
| **Middlewares** | 7 | `app.body-parser`、`app.cors`、`app.custom-language`、`app.helmet`、`app.request-id`、`app.response-time`、`app.url-version` | 移除 `express` 类型导入；保留兼容中间件逻辑 |
| **File** | 2 | `file.decorator.ts`、`file.interface.ts` | 替换 `Express.Multer.File` 为通用文件接口或 `@nestjs/platform-node` 导出的类型 |
| **Logger** | 1 | `logger.option.service.ts` | 脱钩 `express` 类型导入 |
| **Req / Res** | 4 | `request.interface.ts`、`response.file.interceptor.ts`、`response.interceptor.ts`、`response.paging.interceptor.ts` | 改用轻量适配器无关类型 |
| **Session** | 2 | `session.service.interface.ts`、`session.service.ts` | 仅脱钩 `express` 类型导入 |

## 3. 联动移除的依赖

- `@nestjs/platform-express`
- `@types/express`（在 21 处类型脱钩并验证 `pnpm typecheck` 通过后移除）

## 4. 验收标准

- [ ] `@nestjs/platform-express` 已卸载，全局无 `platform-express` 引用。
- [ ] `bootstrapMicroservice()`、`src/main.ts`、`test/e2e/*.e2e-spec.ts` 均使用 `NodeAdapter` + `NestNodeApplication`。
- [ ] `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（**100%**）、`pnpm test:e2e` 全部通过。
