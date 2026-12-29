# 接口开发规范（API Development Guidelines）

> 本规范定义了本仓库（**4 个服务 + 5 个基座包**）的 HTTP 接口设计、鉴权、模块结构、校验、响应与质量门禁标准，适用于所有新增与维护的接口。

---

## 1. 服务边界与路由前缀

| 服务 | 默认端口 | 网关前缀 | 职责定位 |
|---|---|---|---|
| `gateway` | `7002` | — | 统一入口、JWT 验签、Header 清洗、反向代理、安全头、Prometheus `/metrics` |
| `identity-service` | `7003` | `/api/identity` | 账号、认证、ES512 JWT、Session、Role、Policy（CASL）、ApiKey、活动记录 |
| `audit-service` | `7004` | `/api/audit` | 跨服务审计日志（`InternalKeyGuard` 保护） |
| `music-service` | `7005` | `/api/music` | Admin + App 一体化业务服务 |

- **端路由分组**：使用 NestJS `RouterModule.register(...)` 集中挂载前缀，不在 Controller 的 `@Controller({ path })` 中硬编码端前缀。
  - `/admin` → `RoutesAdminModule`（后台管理端，全部强制登录）
  - `/app` → `RoutesAppModule`（App 客户端，支持 `@Public()`、`@OptionalAuth()` 与默认强制登录混合）
  - `/public` → `RoutesPublicModule`（公开端）
  - `/system` → `RoutesSystemModule`（健康检查、系统探针）
- **健康检查**：每个服务暴露 `GET /<service>/health`（`@Public()`，供 Docker / K8s / Gateway 探测）。
- **Swagger 文档**：开发环境（`NODE_ENV !== "production"`）**必须**接入 Swagger（默认 `/docs`，JSON 为 `/docs-json`）；正式环境（`NODE_ENV === "production"`）**严禁启用 Swagger**。
- **依赖约束**：业务服务只依赖 5 个基座包：`@boilerplate/contracts`、`@boilerplate/core`、`@boilerplate/database`、`@boilerplate/storage`、`@boilerplate/notify`。

---

## 2. 修饰器驱动的默认全校验鉴权（Secure by Default）

> **核心原则**：默认全部接口必须登录，通过修饰器显式声明例外。

### 2.1 统一鉴权修饰器（`@boilerplate/core`）
- **无修饰器（默认）**：**必须登录**（全局 `APP_GUARD` 强制校验 `x-user-id`，缺失返回 `401`）。
- **`@Public()`**：显式免登录（如 `/health`、公开主页、登录/注册）。
- **`@OptionalAuth()`**：可选登录（不带 Token 允许游客访问；**带了无效/过期 Token 返回 `401`**）。
- **`@RequireAdminAuth()`**：管理端强保护，**任何情况下不可被 `@Public()` 或 `@OptionalAuth()` 绕过**（纵深防御）。

### 2.2 Gateway 职责（统一验签与透传）
- `GATEWAY_ROUTES` 仅维护前缀转发映射（`/api/identity`、`/api/audit`、`/api/music`）。
- 入站强制清洗外部传入的 `x-internal-key`、`x-user-id`、`x-user-roles`（`sanitizeInboundHeaders`）。
- **只要请求携带 `Authorization: Bearer <token>`**：一律在网关验签——合法则注入 `x-user-id`、`x-user-roles` 并转发；**无效/过期直接返回 `401`**（便于前端无感刷新 Token，不掉登录）。
- 未携带 Token 时透传给下游服务，由下游全局 `APP_GUARD` 按修饰器严格放行或拒绝（`401`）。

---

## 3. 认证与会话约定（由 `identity-service` 统一承载）

- 认证、注册、密码、JWT 签发、刷新 Token、会话管理均统一由 `identity-service` 负责，业务服务不重复实现。
- 前端统一调用 `/api/identity/*`：
  - 登录：`POST /api/identity/auth/login/credential`
  - 注册：`POST /api/identity/auth/sign-up`
  - 刷新：`POST /api/identity/auth/refresh`
  - 退出当前设备：`POST /api/identity/auth/logout`
  - 退出全部设备：`POST /api/identity/auth/logout-all`
  - 当前设备会话详情：`GET /api/identity/session/current`
  - 撤销指定其他设备：`DELETE /api/identity/session/revoke/:session`
- 业务服务通过网关注入的 `x-user-id`、`x-user-roles` 识别用户；业务库用户档案以 `userId`（唯一索引）关联，推荐采用 **`lazy upsert`** 在首次访问 `/me` 时自动建档。
- **事务与缓存顺序**：涉及登录/建会话时，**必须先 `commitTransaction` 成功，再写入 Redis Session / BullMQ 延迟任务**，防止 DB 回滚产生孤儿会话。
- **Redis TTL 单位**：`cache-manager` v6 的 TTL 单位为**毫秒（ms）**，秒级配置必须 `* 1000`。

---

## 4. 业务模块目录与装饰器规范

```text
apps/<service>/src/modules/<feature>/
├── <feature>.module.ts
├── constants/                         # 常量（如 *.doc.constant.ts / *.list.constant.ts）
│   ├── <feature>.doc.constant.ts      # Swagger 参数定义
│   └── <feature>.list.constant.ts     # 默认分页 / 搜索字段
├── controllers/                       # 按端拆分控制器（*.admin / *.app / *.public）
│   ├── <feature>.admin.controller.ts
│   └── <feature>.app.controller.ts
├── decorators/                        # 模块专属装饰器（按需，如组合鉴权/参数提取装饰器）
├── docs/                              # 独立 OpenAPI 装饰器组合（*.admin.doc.ts / *.app.doc.ts）
│   ├── <feature>.admin.doc.ts
│   └── <feature>.app.doc.ts
├── dtos/
│   ├── request/                       # 请求 DTO（Zod Schema + z.infer 类型）
│   └── response/                      # 响应 DTO（区分 Admin / App / 公开脱敏）
├── enums/                             # 枚举与业务状态码（*.enum.ts / *.status-code.enum.ts）
├── exceptions/                        # 模块专属异常（按需）
├── guards/                            # 模块专属守卫（按需，如 *.guard.ts / 状态/权限守卫）
├── interceptors/                      # 模块专属拦截器（按需）
├── interfaces/                        # 接口定义（如 *.service.interface.ts / *.interface.ts）
├── pipes/                             # 参数解析与前置断言（*.parse.pipe.ts / *.is-*.pipe.ts）
├── processors/                        # 异步队列 / 事件消费者（按需，BullMQ / RabbitMQ）
├── providers/                         # 外部适配器实现（按需，多供应商切换场景）
├── repository/
│   ├── <feature>.repository.module.ts
│   ├── entities/<feature>.entity.ts   # 继承 DatabaseEntityBase
│   └── repositories/<feature>.repository.ts  # 继承 DatabaseRepositoryBase
├── services/                          # 业务编排与 DTO 映射（*.service.ts）
├── strategies/                        # Passport / 业务策略（按需）
└── validations/                       # 自定义 Zod 校验规则（按需）
```

> **按需创建原则**：标注「按需」的目录仅在模块确实需要对应能力时创建，避免空文件夹。

### Controller 装饰器固定顺序

```ts
@ExampleAdminGetDoc()                  // 1. Swagger Doc 装饰器（抽离在 docs/）
@Response("example.get")               // 2. 响应包装 / i18n 消息键
@PolicyAbilityProtected({...})         // 3. 权限 / 角色（identity-service）
@PolicyRoleProtected(...)
@RequireAdminAuth()                    // 4. 登录态守卫（或无修饰器默认强制登录）
@HttpCode(HttpStatus.OK)               // 5. HTTP 状态码（按需）
@Get("/get/:id")                       // 6. HTTP Method
```

---

## 5. 参数校验、响应格式与多语言（i18n）

- **参数校验**：所有 Params / Query / Body 统一使用 **Zod**（`@boilerplate/core` 提供的 `ZodValidationPipe` + `z.infer<typeof Schema>`）和/或 Pipe（`RequestRequiredPipe`、`*ParsePipe`）。
- **正则搜索安全**：关键词模糊查询必须使用 `@boilerplate/database` 提供的 **`escapeRegex(keyword)`**，禁止直接 `new RegExp(userInput, "i")`。
- **响应格式**：
  - 单条 / 操作：`{ data: <ResponseDto> }`（或无返回值 `void`）
  - 分页列表：`{ data: <ResponseDto>[], _pagination: { total, totalPage } }`
  - **出参脱敏与校验**：在 `@Response(msg, { schema })` / `@ResponsePaging(msg, { schema })` 中传入 Zod Schema，拦截器自动校验并剔除未声明的敏感字段（如密码、邮箱、手机号、内部状态）。
- **异常处理**：
  - 资源不存在 → `NotFoundException("<module>.error.notFound")`
  - 未登录 / Token 失效 → `UnauthorizedException`（`401`）
  - 无权限 / 状态禁止 → `ForbiddenException`（`403`）
  - 参数 / 业务冲突 → `BadRequestException` / `ConflictException`
  - 5xx 错误由 `GlobalHttpExceptionFilter` 先记录原始错误与堆栈，再在生产环境对客户端脱敏。
- **多语言**：所有新增业务模块必须在 `apps/<service>/src/languages/{zh-cn,en}/<module>.json` 中维护中英文文案（默认 **`zh-cn`**），禁止在代码里硬编码返回文本。

---

## 6. 禁止事项（Forbidden Patterns）

1. ❌ 在业务服务中实现登录、密码、JWT 签发或 Session 逻辑。
2. ❌ 在 Admin Controller 上加 `@Public()` 或 `@OptionalAuth()`（全局 `APP_GUARD` 确保 `@RequireAdmin()` 不可被绕过）。
3. ❌ 对带了无效/过期 Token 的公开或可选登录接口静默放行（必须返回 `401` 以便前端无感刷新）。
4. ❌ 将秒级 TTL 直接传给 `cache-manager` v6（必须 `* 1000` 转为毫秒）。
5. ❌ 在 DB 事务提交前写入 Redis / BullMQ 副作用。
6. ❌ 将用户输入未转义直接拼入 `new RegExp(...)`。
7. ❌ 直接把 Mongoose `Document` 原样返回给客户端（必须经 mapper / DTO 脱敏映射）。
8. ❌ 在 `packages/*` 中反向依赖 `apps/*`。
9. ❌ 在正式环境（`NODE_ENV === "production"`）启用 Swagger，或在开发环境中缺失 Swagger 文档挂载。

---

## 7. 新开发一个接口的标准清单（Checklist）

每次新增接口按以下步骤逐项完成并勾选确认：

### Step 1：明确归属与路由
- [ ] 确定所属服务（`identity-service` / `audit-service` / `music-service` / 新业务服务）与所属模块 `apps/<service>/src/modules/<feature>/`。
- [ ] 确定端分组（仅允许 `/admin`、`/app`、`/public`、`/system`），通过 `RouterModule` 挂载，不在 `@Controller({ path })` 中硬编码端前缀。
- [ ] 确定 HTTP 方法与路径语义（查询 `GET`、创建 `POST`、全量更新 `PUT`、局部状态变更 `PATCH`、删除 `DELETE`）。

### Step 2：确认鉴权与安全策略
- [ ] **默认要求登录**（依赖服务全局 `APP_GUARD`）。
- [ ] 若为公开接口（如列表、详情、健康检查），显式加 `@Public()`。
- [ ] 若为可选登录接口（未登录可访问、带失效 Token 返回 `401`），显式加 `@OptionalAuth()`。
- [ ] 若为后台管理接口，显式加 `@RequireAdminAuth()`（如在 `identity-service` 需叠加 `@PolicyRoleProtected` + `@PolicyAbilityProtected`）。
- [ ] 若涉及资源归属（如“只能改自己的数据”），在 Service 或专属 Guard 中校验 `doc.userId === req.user.userId`。
- [ ] 若涉及内部服务调用，使用 `InternalKeyGuard`。

### Step 3：定义请求与响应 Zod Schema
- [ ] 在 `dtos/request/` 定义 Zod Schema，并导出 `z.infer<typeof ...>` 类型：
  - Body → `@ZodBody(schema)`
  - Query → `@ZodQuery(schema)`（数字/分页参数使用 `z.coerce.number()`）
  - Params → `@ZodParams(schema)` 或单字段 `@ZodParam("id", schema)`
  - 文件 → 单文件 `@ZodFile(schema)` / 多文件 `@ZodFiles(schema)`
  - 请求头 → `@ZodHeaders(schema)`
  - 需要兼容 Swagger class 元数据时，在 DTO 类上挂 `static readonly schema = schema`。
- [ ] 在 `dtos/response/` 定义响应 Zod Schema（公开接口、登录用户接口、后台管理接口各自独立，**公开 Schema 严禁包含密码、邮箱、手机号、内部状态**）。

### Step 4：枚举、常量、Pipe 与 Guard（按需）
- [ ] 在 `enums/` 定义状态/类型枚举及业务错误码。
- [ ] 在 `constants/` 定义 `<feature>.doc.constant.ts`（Swagger 参数定义）与 `<feature>.list.constant.ts`（默认分页/搜索字段）。
- [ ] 资源 ID 存在性校验抽离到 `pipes/<feature>.parse.pipe.ts`（不存在抛 `NotFoundException("<feature>.error.notFound")`）。
- [ ] 复杂权限/状态前置拦截抽离到 `guards/`（仅在确实需要时创建）。

### Step 5：数据访问层（Repository）与业务层（Service）
- [ ] Entity 放在 `repository/entities/<feature>.entity.ts`，继承 `DatabaseEntityBase`，为高频查询/筛选字段加索引，唯一业务键加 `unique: true`。
- [ ] Repository 放在 `repository/repositories/<feature>.repository.ts`，继承 `DatabaseRepositoryBase<Entity, Doc>`。
- [ ] 关键词模糊查询必须使用 `@boilerplate/database` 的 `escapeRegex(keyword)`，并限制分页大小上限（如 `max(100)`）。
- [ ] 涉及多文档写入时使用 `databaseService.withTransaction(...)`。
- [ ] 涉及 Redis / BullMQ / RabbitMQ 副作用时，**必须等 DB 事务 `commit` 成功后再执行**；写入 `cache-manager` v6 的 TTL 必须为毫秒（`* 1000`）。
- [ ] 涉及文件上传/邮件/短信时，分别复用 `@boilerplate/storage`、`@boilerplate/notify`。

### Step 6：Swagger 文档与 Controller 编排
- [ ] 在 `docs/<feature>.{admin,app}.doc.ts` 中抽离 `@Doc*` 装饰器组合，可复用 `zodToOpenApiSchema(schema)` 生成 OpenAPI Schema。
- [ ] **文档与实现严格同步**：凡涉及接口路径、请求参数、响应结构、鉴权方式（如 `Bearer` / `refreshToken` / `x-api-key` / `@Public()`）的任何新增或修改，**必须同步更新对应的 `*.doc.ts` 与 Swagger 声明**，并在提交前核对实时 `/docs-json` 确认无陈旧 Header 或字段。
- [ ] Controller 严格遵守装饰器顺序：`Doc` → `Response/ResponsePaging` → `Policy/Role` → `Auth` → `HttpCode` → `HTTP Method`。
- [ ] 出参统一使用 `@Response("<feature>.<action>", { schema })` 或 `@ResponsePaging("<feature>.list", { schema })` 进行统一信封包装与 Zod 自动脱敏。
- [ ] 所有业务异常均抛出语义化 `HttpException` 并携带 i18n key（禁止硬编码中文/英文提示）。

### Step 7：多语言（i18n）与模块挂载
- [ ] 在 `apps/<service>/src/languages/zh-cn/<feature>.json` 与 `en/<feature>.json` 中**同步补齐**本次新增的成功消息与错误消息 key（默认 `zh-cn`）。
- [ ] 在 `<feature>.module.ts` 中导入 `<feature>.repository.module.ts` 与所需基座模块，导出 Service。
- [ ] 在对应的 `Routes{Admin,App,Public,System}Module` 中导入 `<feature>.module.ts` 并注册 Controller。

### Step 8：测试与质量门禁
- [ ] 编写单元测试（`test/*.spec.ts`），至少覆盖：
  - [ ] 正常返回路径与出参 Zod 自动脱敏（确保多余敏感字段被剔除）
  - [ ] 请求参数校验失败（`400`）
  - [ ] 未登录访问受保护接口（`401`）与带失效 Token 访问可选登录接口（`401`）
  - [ ] 无权限或 Admin 强保护不可绕过（`403` / `401`）
  - [ ] 资源不存在（`404`）与冲突场景（`409`）
- [ ] 关键链路补充 E2E 测试（`test/e2e/*.e2e-spec.ts`）。
- [ ] **接口变更文档必检项**：改动了接口或鉴权装饰器（如增删 Guard、`@ApiKeyProtected()`、`@Public()`、DTO 字段）后，已同步更新 `*.doc.ts` 并重启/核验 `/docs-json`，确保文档与实际校验逻辑完全一致。
- [ ] 将新增核心文件纳入 `vitest.config.mts` 覆盖率统计（目标 **100%**）。
- [ ] 全部门禁通过：

```bash
pnpm check        # Vite+ 格式化与 lint（0 warnings / 0 errors）
pnpm typecheck    # TypeScript 类型检查（0 errors）
pnpm test:cov     # Vitest 单元测试（目标文件 100% 覆盖率）
pnpm test:e2e     # E2E 集成测试
pnpm build        # NestJS SWC 构建（TSC 0 issues）
```

### 参考模板（最小完整示例）

```ts
@ExampleAppProfileDoc()
@Public()
@Response("example.profile", { schema: ExamplePublicResponseSchema })
@HttpCode(HttpStatus.OK)
@Get("/profile/:id")
async profile(
	@ZodParam("id", z.string().min(1)) id: string,
	@ZodQuery(ExampleQuerySchema) query: z.infer<typeof ExampleQuerySchema>
) {
	const entity = await this.exampleService.findOneByIdOrThrow(id, query)
	return { data: entity } // 拦截器自动执行 ExamplePublicResponseSchema.parse 并剥离敏感字段
}
```
