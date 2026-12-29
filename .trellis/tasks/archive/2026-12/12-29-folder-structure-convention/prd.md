# 定义 Monorepo 文件夹结构与命名规范

## 1. 背景与目标

经过多轮微服务化重构后，当前项目已稳定为 **无根目录 `src/`** 的纯正 pnpm Workspace Monorepo（`apps/*` + `packages/{contracts,common,database}`）。为保证团队成员、AI 助手及后续新增服务风格高度一致，需要固化一套清晰、可执行、可校验的文件夹与命名规范。

## 2. 规范范围

### 2.1 顶层目录规范

```text
nestjs-boilerplate/
├── .github/workflows/     # CI/CD（ci.yml 提交门禁 / docker-release.yml Tag 镜像发布）
├── .trellis/              # Trellis 规范与任务管理
├── .vscode/               # 编辑器统一配置（Oxc / EditorConfig / Vitest）
├── apps/                  # 可独立部署的微服务（kebab-case）
│   ├── gateway/           # API 网关（7002）
│   ├── identity-service/  # 身份与 RBAC（7003）
│   ├── audit-service/     # 审计日志（7004）
│   ├── infra-service/     # 基础设施服务：storage / mail / messaging（7005）
│   └── demo-service/      # 示例业务微服务活模板（7006）
├── packages/              # 可复用共享包（kebab-case，命名空间 @boilerplate/<name>）
│   ├── contracts/         # 纯契约、常量、枚举与跨服务接口（零运行时依赖）
│   ├── common/            # 轻量微服务底座（bootstrap / i18n / event-bus / metrics / lock / idempotency / service-client / utils）
│   └── database/          # 独立 Mongoose 数据库封装（供需要独立 DB 的业务服务按需引入）
├── ci/                    # 本地 docker-compose 辅助配置（如 jwks-server）
├── docs/                  # 架构与模块说明文档
├── scripts/               # 工程脚手架、Docker 构建、迁移模板与运行时别名解析
├── test/                  # 单元测试（*.spec.ts）与 E2E 测试（e2e/*.e2e-spec.ts）
└── <root configs>         # package.json / tsconfig*.json / vite.config.ts / vitest*.mts / dockerfile / .editorconfig / .gitattributes
```

**禁止事项**：
- 禁止在仓库根目录重建 `src/`。
- 禁止将临时文件、日志、密钥（`keys/`）、本地环境（`.env`）提交至 Git。

### 2.2 共享包准入规则

| 类型 | 是否进入 `packages/` | 示例 |
| --- | --- | --- |
| 绝大多数（≥3/5）服务依赖的底座能力 | ✅ 进入 `packages/common` | `bootstrap`、`i18n`、`event-bus`、`metrics`、`ServiceClient`、`InternalKeyGuard` |
| 跨服务纯类型、枚举、事件 Topic、响应契约 | ✅ 进入 `packages/contracts` | `SERVICE_NAMES`、`EVENT_TOPICS`、`CONTEXT_HEADERS`、`SupportedLanguage` |
| 独立于特定业务服务、多个业务服务按需直连的技术封装 | ✅ 独立 `packages/<tech>` | `packages/database`（Mongoose `DatabaseRepository` / 装饰器） |
| 单一服务专属能力或应通过 HTTP 调用的中心服务 | ❌ 留在对应 `apps/<service>/src/` | `storage` / `mail` / `messaging` 归属 `apps/infra-service` |

### 2.3 依赖方向红线

```text
apps/*  ───►  packages/*  ───►  packages/contracts
  ╳ 禁止 apps/A 直接 import apps/B 的源码
  ╳ 禁止 packages/contracts 依赖任何运行时框架/DB 包
  ╳ 禁止 packages/common 依赖 mongoose / @aws-sdk / nodemailer 等重型 SDK
```

### 2.4 单个微服务标准目录（`apps/<name>-service/src/`）

- 轻量服务（参考 `demo-service`、`audit-service`）：
  - `main.ts`（调用 `bootstrapMicroservice` 启动）
  - `<name>-service.module.ts`
  - 可选：`modules/`、`configs/`、`languages/`
- 复杂领域服务（参考 `identity-service`）：
  - `main.ts`、`cli.ts`、`instrument.ts`、`swagger.ts`
  - `app/`（全局模块、中间件、过滤器、环境校验 DTO）
  - `common/`（仅限本服务内部复用的助手）
  - `configs/`（本服务专属配置）
  - `languages/{zh-cn,en}/*.json`（默认 `zh-cn`）
  - `migration/`（种子与迁移命令）
  - `modules/<domain>/`（领域模块）
  - `router/`（分层路由：`system` / `public` / `shared` / `admin`）
  - `worker/`（队列消费者）

### 2.5 共享包标准目录（`packages/<name>/`）

所有共享包统一使用 `@boilerplate/<name>` 命名空间，必须具备 `package.json`（`"main": "src/index.ts"`, `"types": "src/index.ts"`）与单一导出入口 `src/index.ts`：

- **轻量型共享包**（参考 `contracts`、`common` — 文件少、扁平清晰）：
  ```text
  packages/<name>/
  ├── package.json
  └── src/
      ├── index.ts                # 统一导出入口（禁止外部绕过 index 深层引用）
      ├── <feature>.ts            # 按能力拆分单文件（kebab-case）
      └── languages/{zh-cn,en}/   # 可选：通用 JSON 语言包（默认 zh-cn）
  ```
- **模块化共享包**（参考 `database` — 含 NestJS Module / 装饰器 / 仓储 / DTO）：
  ```text
  packages/<name>/
  ├── package.json
  └── src/
      ├── index.ts                # 统一导出入口
      ├── <name>.module.ts        # 可选：NestJS 动态/全局模块
      ├── bases/                  # 基类（EntityBase / Repository）
      ├── constants/              # 常量
      ├── decorators/             # 自定义装饰器
      ├── dtos/                   # DTO
      ├── entities/               # 公共实体/Schema
      ├── enums/                  # 枚举
      ├── interfaces/             # 接口契约
      └── services/               # 核心服务
  ```

**共享包硬约束**：
- 包内相互引用一律使用**相对路径**（禁止写 `src/...` 或 `@app/...` 反向依赖业务服务）。
- 外部消费一律通过 `@boilerplate/<name>` 根入口导入。
- 空目录不创建，按实际复杂度选择扁平或分目录。
- 命名统一 `kebab-case`。

### 2.6 领域模块标准内部目录（`modules/<domain>/`）

统一使用**复数目录名 + kebab-case**，按职责拆分：

```text
modules/<domain>/
├── <domain>.module.ts
├── constants/          # 常量（<domain>.constant.ts）
├── controllers/        # 控制器（<domain>.<layer>.controller.ts）
├── decorators/         # 装饰器（<domain>.decorator.ts）
├── docs/               # Swagger 文档装饰器（<domain>.<layer>.doc.ts）
├── dtos/
│   ├── request/        # 请求 DTO（<domain>.<action>.request.dto.ts）
│   └── response/       # 响应 DTO（<domain>.<action>.response.dto.ts）
├── enums/              # 枚举与错误码（<domain>.enum.ts / <domain>.status-code.enum.ts）
├── guards/             # 守卫（<domain>.<name>.guard.ts）
├── interfaces/         # 接口契约（<domain>.interface.ts / <domain>.service.interface.ts）
├── pipes/              # 管道（<domain>.<name>.pipe.ts）
├── providers/          # 策略实现（<impl>-<domain>.provider.ts）
├── repository/
│   ├── entities/       # 实体与 Schema（<domain>.entity.ts）
│   ├── repositories/   # 仓储（<domain>.repository.ts）
│   └── <domain>.repository.module.ts
└── services/           # 领域服务（<domain>.service.ts）
```

> **精简原则**：空目录不要创建，按模块实际复杂度按需建子目录。

### 2.7 文件与目录命名规则

- **所有目录与文件名**：一律使用 `kebab-case`（禁止拼写错误如 `enties/`，禁止混用 camelCase 目录名）。
- **多语言文件**：`languages/<lang>/<namespace>.json`（当前统一 `zh-cn`、`en`，默认 `zh-cn`）。
- **测试文件**：单元测试 `test/<target>.spec.ts`，E2E 测试 `test/e2e/<service>.e2e-spec.ts`。
- **配置文件**：统一使用 `.ts` / `.mts` / `.json` / `.yml`（避免散落多套工具配置）。

## 3. 落地步骤

1. 在 `.trellis/spec/backend/` 新增正式规范文档 `folder-structure.md`（并更新索引）。
2. 检查并微调 `scripts/gen-service.mjs`，确保新建服务默认符合上述结构（含 `CommonI18nModule`）。
3. 核对当前仓库目录是否存在违例命名（如历史遗留 `apiKey.json` 等说明或豁免清单）。
4. 在 `README.md` 链接到 `.trellis/spec/backend/folder-structure.md`。
5. 提交并推送至 `origin/nestjs`。

## 4. 验收标准

- [ ] `.trellis/spec/backend/folder-structure.md` 内容完整、与真实仓库 100% 一致
- [ ] `scripts/gen-service.mjs` 生成的服务符合本规范
- [ ] `README.md` 已补充规范文档入口
- [ ] `pnpm verify` 全绿
