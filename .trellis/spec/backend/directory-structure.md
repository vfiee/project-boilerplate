# Monorepo 文件夹结构与命名规范

## 1. 顶层目录规范（无根目录 `src/`）

```text
nestjs-boilerplate/
├── .github/workflows/     # CI/CD（ci.yml 提交门禁 / docker-release.yml Tag 镜像发布）
├── .trellis/              # Trellis 规范与任务管理
├── .vscode/               # 编辑器统一配置（Oxc / EditorConfig / Vitest）
├── apps/                  # 可独立部署的微服务（kebab-case）
│   ├── gateway/           # API 网关（7002，不直连 DB，不含业务逻辑）
│   ├── identity-service/  # 身份与 RBAC（7003）
│   ├── audit-service/     # 审计日志（7004）
│   └── music-service/     # 音乐业务服务（7005，集成 Admin 后台 + App 客户端接口）
├── packages/              # 5 个单向分层基座包（kebab-case，命名空间 @boilerplate/<name>）
│   ├── contracts/         # L0：纯契约、常量、枚举与跨服务接口（零运行时依赖）
│   ├── core/              # L1：统一 NestJS 开发基座（bootstrap / event-bus / http / i18n / observability / resilience / doc / file / helper / logger / message / pagination / request / response / utils）
│   ├── database/          # L1：独立 Mongoose 数据库基座（Repository / Entity / 事务 / 慢查询）
│   ├── storage/           # L1：独立对象存储基座包（local / s3）
│   └── notify/            # L1：统一对外通知基座包（mail / sms + templates）
├── ci/                    # 本地 docker-compose 辅助配置（如 jwks-server）
├── docs/                  # 架构与模块说明文档
├── scripts/               # 工程脚手架、Docker 构建、迁移模板与运行时别名解析
├── test/                  # 单元测试（*.spec.ts）与 E2E 测试（e2e/*.e2e-spec.ts）
└── <root configs>         # package.json / tsconfig*.json / vite.config.ts / vitest*.mts / dockerfile / .editorconfig / .gitattributes
```

**禁止事项**：
- 禁止在仓库根目录重建 `src/`。
- 禁止将 `.env`、`keys/`、日志或临时产物提交至 Git。

## 2. 依赖方向红线与共享包准入

```text
apps/*  ───►  packages/nest-kit  ───►  packages/{common,database}  ───►  packages/contracts
  ╳ 禁止 apps/A 直接 import apps/B 的源码
  ╳ 禁止 packages/* 反向依赖任何 apps/*
  ╳ 禁止 packages/contracts 依赖任何运行时框架或 DB 包
```

| 类型 | 归属 | 示例 |
| --- | --- | --- |
| 绝大多数（≥3/5）服务依赖的轻量底座 | `packages/common` | `bootstrap`、`CommonI18nModule`、`event-bus`、`metrics`、`ServiceClient`、`InternalKeyGuard` |
| 跨服务纯类型、枚举、事件 Topic、响应契约 | `packages/contracts` | `SERVICE_NAMES`、`EVENT_TOPICS`、`CONTEXT_HEADERS`、`SupportedLanguage` |
| 独立于业务服务、多个服务按需直连的技术封装 | `packages/<tech>` | `packages/database` |
| 可插拔基础设施能力（`forRoot` / `ConfigModule` 按需集成） | `packages/<name>/src/` | `@boilerplate/storage`、`@boilerplate/mail`、`@boilerplate/messaging` |

## 3. `packages/<name>/` 共享包目录规范

所有共享包必须包含 `package.json`（`"main": "src/index.ts"`, `"types": "src/index.ts"`）与唯一导出入口 `src/index.ts`：

- **轻量型共享包**（参考 `contracts`、`common`）：
  ```text
  packages/<name>/
  ├── package.json
  └── src/
      ├── index.ts                # 统一导出入口（禁止外部绕过 index 深层引用）
      ├── <feature>.ts            # 按能力拆分单文件（kebab-case）
      └── languages/{zh-cn,en}/   # 可选：通用 JSON 语言包（默认 zh-cn）
  ```
- **模块化共享包**（参考 `database`）：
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
- 包内相互引用一律使用**相对路径**（严禁写 `src/...` / `@app/...` 反向依赖业务服务）。
- 外部消费一律通过 `@boilerplate/<name>` 根入口导入。
- 空目录不创建，按实际复杂度选择扁平或分目录。

## 4. `apps/<name>-service/src/` 微服务目录规范

- **轻量服务**（参考 `audit-service`、`music-service`）：`main.ts`（调用 `bootstrapMicroservice`）+ `<name>-service.module.ts`（引入 `CommonI18nModule`）+ 按需 `router/`、`modules/`、`configs/`、`languages/`。
- **复杂领域服务**（参考 `identity-service`）：`main.ts`、`cli.ts`、`instrument.ts`、`swagger.ts` + `app/`、`common/`、`configs/`、`languages/{zh-cn,en}/*.json`、`migration/`、`modules/<domain>/`、`router/`、`worker/`。

## 5. `modules/<domain>/` 领域模块标准内部目录

统一使用**复数目录名 + `kebab-case`**（按需创建，不留空目录）：

```text
modules/<domain>/
├── <domain>.module.ts
├── constants/          # <domain>.constant.ts
├── controllers/        # <domain>.<layer>.controller.ts
├── decorators/         # <domain>.decorator.ts
├── docs/               # <domain>.<layer>.doc.ts
├── dtos/
│   ├── request/        # <domain>.<action>.request.dto.ts
│   └── response/       # <domain>.<action>.response.dto.ts
├── enums/              # <domain>.enum.ts / <domain>.status-code.enum.ts
├── guards/             # <domain>.<name>.guard.ts
├── interfaces/         # <domain>.interface.ts / <domain>.service.interface.ts
├── pipes/              # <domain>.<name>.pipe.ts
├── providers/          # <impl>-<domain>.provider.ts
├── repository/
│   ├── entities/       # <domain>.entity.ts
│   ├── repositories/   # <domain>.repository.ts
│   └── <domain>.repository.module.ts
└── services/           # <domain>.service.ts
```

## 6. 通用命名规范

- **目录与文件**：统一 `kebab-case`（禁止拼写错误如 `enties/`）。
- **多语言文件**：`languages/<lang>/<namespace>.json`（当前统一 `zh-cn`、`en`，默认 `zh-cn`，通过 `nestjs-i18n` 加载）。
- **测试文件**：单元测试 `test/<target>.spec.ts`，E2E 测试 `test/e2e/<service>.e2e-spec.ts`。
