# 参考项目熟悉：`vfiee/a11y-qsl`（理想开发方式对照）

- **参考仓库**：<https://github.com/vfiee/a11y-qsl>
- **项目定位**：基于 **ACK NestJS v11** 的单体后端样板，包含完整的认证/授权/基础设施模块，并带有真实业务模块（如 `bible`、`version`）用于示范日常开发范式。

---

## 1. `a11y-qsl` 的核心开发方式拆解

### 1.1 整体分层
- `src/app/`：`AppModule`、全局 Filter/Guard/Middleware、环境校验 `AppEnvDto`
- `src/common/`：`database`、`doc`、`file`、`helper`、`logger`、`message`、`pagination`、`request`、`response`（**已完全对应当前基座的 `@boilerplate/database` + `@boilerplate/nest-kit`**）
- `src/configs/`：集中式配置加载
- `src/languages/{zh-cn,en}/`：按模块拆分的 JSON i18n 文案（如 `bible.json`、`version.json`）
- `src/migration/`：`nestjs-command` 驱动的种子数据与迁移命令
- `src/modules/<feature>/`：高内聚业务模块
- `src/router/routes/`：按端/角色集中挂路由（如 `RoutesAdminModule` 注册到 `/admin`）
- `src/templates/`、`src/worker/`：邮件/短信模板与 BullMQ 队列枚举

### 1.2 单个业务模块的标准模板（以 `bible` / `version` 为例）

```text
modules/<feature>/
├── <feature>.module.ts
├── constants/
│   ├── <feature>.doc.constant.ts       # Swagger 参数/查询定义
│   └── <feature>.list.constant.ts      # availableSearch / 默认排序字段
├── controllers/
│   └── <feature>.admin.controller.ts   # 按端拆分的控制器（@Controller({ version: "1", path: "/bible" })）
├── docs/
│   └── <feature>.admin.doc.ts          # 独立的 Swagger 装饰器组合（@Doc/@DocRequest/@DocAuth/@DocResponse）
├── dtos/
│   ├── request/                        # create / update / delete-multiple 等请求 DTO
│   └── response/                       # get / list / response 等响应 DTO
├── enums/                              # 模块状态码等枚举（如 version.status-code.enum.ts）
├── interfaces/
│   └── <feature>.service.interface.ts  # Service 契约接口
├── pipes/
│   ├── <feature>.parse.pipe.ts         # 按 id 自动查库，不存在直接抛 BadRequestException("<feature>.notFound")
│   └── <feature>.is-enable.pipe.ts     # 状态前置断言 Pipe
├── repository/
│   ├── <feature>.repository.module.ts
│   ├── entities/<feature>.entity.ts    # @DatabaseEntity + @DatabaseProp + DatabaseSchema + *Doc 类型
│   └── repositories/<feature>.repository.ts  # 继承 DatabaseRepositoryBase<Entity, Doc>
└── services/
    └── <feature>.service.ts            # 纯业务逻辑 + mapGet/mapList（plainToInstance）
```

### 1.3 Controller 的典型书写体验

```ts
@BibleAdminListDoc()
@ResponsePaging("bible.list")
@AuthJwtAccessProtected()
@Get("/list")
async list(
  @PaginationQuery({ availableSearch: BIBLE_DEFAULT_AVAILABLE_SEARCH })
  { _search, _limit, _offset, _order }: PaginationListDto
): Promise<IResponsePaging<BibleListResponseDto>> {
  const bibles = await this.bibleService.findAll({ ..._search }, { paging: { limit: _limit, offset: _offset }, order: _order });
  const total = await this.bibleService.getTotal(_search);
  const totalPage = this.paginationService.totalPage(total, _limit);
  return { _pagination: { total, totalPage }, data: this.bibleService.mapList(bibles) };
}
```

关键特征：
1. **装饰器顺序规范**：`Doc` → `Policy/Role` → `User` → `Auth` → `ApiKey` → HTTP Method。
2. **Swagger 与 Controller 解耦**：所有 OpenAPI 描述收敛在 `docs/*.doc.ts` 和 `constants/*.doc.constant.ts`。
3. **响应包装声明式**：`@Response("module.action")` / `@ResponsePaging("module.list")`，统一走 i18n JSON key。
4. **参数校验前置到 Pipe**：`RequestRequiredPipe` + `EntityParsePipe` + 状态断言 Pipe，Controller 内直接拿到领域文档对象 `BibleDoc`。
5. **数据访问层严格继承基类**：`Repository extends DatabaseRepositoryBase<Entity, Doc>`，Service 内只做编排与 `plainToInstance` 映射。
6. **端路由集中管理**：通过 `RouterModule.register([{ path: "/admin", module: RoutesAdminModule }])` 统一挂前缀，避免每个 Controller 手写 `/admin`。

---

## 2. 与当前 `nestjs-boilerplate` 基座的对照

| 维度 | `a11y-qsl`（参考项目） | 当前 `nestjs-boilerplate`（现状） | 结论 |
|---|---|---|---|
| `common` 基础能力 | `src/common/{database,doc,file,helper,logger,message,pagination,request,response}` | 已拆分为 `@boilerplate/database` + `@boilerplate/nest-kit` + `@boilerplate/common` + `@boilerplate/contracts` | **基座已完全具备且更清晰** |
| 数据层 | `DatabaseRepositoryBase` / `DatabaseEntity`（存在正则注入/timestamps bug） | `packages/database` 已修复安全漏洞、加事务 `withTransaction`、慢查询插件与 100% 单测 | **当前基座更强** |
| 工程化 / CI | ESLint + Prettier + Husky + Jest + Yarn | Vite+ (`vp check/fmt/lint`) + Vitest 100% 覆盖 + GitHub Actions（CI + Tag 镜像发布）+ pnpm | **当前基座更强** |
| 业务模块示范 | `bible` / `version` 完整展示了 CRUD + Doc + Pipe + Pagination + i18n 范式 | `apps/demo-service` 目前偏轻量，尚未按此标准落一个完整示范业务模块 | **待对齐** |
| 服务装配体验 | `src/app/app.module.ts` + `src/router/routes/` 一站式装配 | `identity-service` 已装配完整，但其他微服务（如 `demo-service`）还未统一复用 `nest-kit` 装饰器工作流 | **待对齐** |
| 路由前缀管理 | `RouterModule.register` 按 `/admin`、`/public` 等端分组 | 待统一规范（或由网关 + 服务内 `RouterModule` 协同） | **待对齐** |
| 多语言文件组织 | 每个模块独立 `<module>.json`（中英文） | `packages/common` 已有 `nestjs-i18n`（`common.json`），`identity-service` 有模块级 JSON；新服务需沿用同约定 | **部分对齐** |

### `a11y-qsl` 中**不应**照搬的旧实践
- `src/router/routes/routes.admin.module.ts` 中存在重复 `imports`（如 `UserModule`/`ApiKeyModule`/`RoleModule` 等写了两遍）。
- `src/common/database/enties/` 拼写错误及旧版 `DatabaseHelperQueryContain` 未转义正则。
- `package.json` 中的 `yarn`、`@nestjs/platform-express`、ESLint/Prettier 组合、未纳入单测覆盖率门禁。
- 业务模块里把所有 `aws` / `email` / `sms` / `user` / `bible` 耦合在同一个单体进程。

---

## 3. 建议的后续对齐方向（待用户确认）

1. **以 `apps/demo-service` 作为新业务服务标准样板**：按 `a11y-qsl` 的 `bible` 模块结构（`controllers` / `docs` / `dtos/{request,response}` / `pipes` / `repository/{entities,repositories}` / `services` / `constants` / `interfaces` + `languages/{zh-cn,en}/<module>.json`）落地一个完整的 CRUD 示范模块，全部从 `@boilerplate/nest-kit`、`@boilerplate/database`、`@boilerplate/common`、`@boilerplate/contracts` 导入。
2. **沉淀统一业务开发规范**：在 `.trellis/spec/backend/` 中补充装饰器顺序、Doc 分离、Pipe 校验、Response/ResponsePaging 包装和 i18n key 命名规范。
3. **检查 `nest-kit` 导出完整性**：确认新服务只通过 `import { ... } from "@boilerplate/nest-kit"` 即可无痛写出与 `a11y-qsl` 完全一致的 Controller / Doc / Service / Repository 代码（必要时补齐 `CommonModule` 或一键 `NestKitModule` 注册）。
