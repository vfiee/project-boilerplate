# 替换 Express 为 node-http 适配器

> 父任务：`12-28-deps-and-http-adapter` | **Stage 2**

## 目标适配器（已确认 & npm 验证）

- 包名：**`@nestjs/platform-node`**（最新 **`12.7.6`**）
- 描述：*Run NestJS directly on node:http, with no framework underneath: the fastest NestJS HTTP adapter.*
- 关键前置：**升级 `@nestjs/core` / `@nestjs/common` 等核心包至 `^12.0.0`**（满足 `peerDependencies`）。

## 受影响的 21 个 Express 引用文件（已扫描定位）

- 入口：`src/main.ts`
- Filters（4）：`app.general.filter.ts`、`app.http.filter.ts`、`app.validation-import.filter.ts`、`app.validation.filter.ts`
- Middlewares（7）：`app.body-parser.middleware.ts`、`app.cors.middleware.ts`、`app.custom-language.middleware.ts`、`app.helmet.middleware.ts`、`app.request-id.middleware.ts`、`app.response-time.middleware.ts`、`app.url-version.middleware.ts`
- File（2）：`file.decorator.ts`、`file.interface.ts`
- Logger（1）：`logger.option.service.ts`
- Request/Response（4）：`request.interface.ts`、`response.file.interceptor.ts`、`response.interceptor.ts`、`response.paging.interceptor.ts`
- Session（2）：`session.service.interface.ts`、`session.service.ts`

## 验收标准

- [ ] 移除 `@nestjs/platform-express`、`@types/express`、`body-parser`、`@types/body-parser`。
- [ ] `packages/common/src/bootstrap.ts` 与上述 21 处文件完成向目标适配器迁移，全局无 Express 强绑定。
- [ ] 响应头、异常处理、`x-trace-id` 透传、校验管道、健康探针 `/health/live` & `/health/ready` 全部正常。
- [ ] `pnpm typecheck`、`pnpm build`、`pnpm test:cov`（100% 门禁）、`pnpm test:e2e` 全部通过。
