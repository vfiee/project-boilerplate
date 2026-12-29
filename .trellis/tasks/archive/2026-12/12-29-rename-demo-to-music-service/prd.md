# 将 `demo-service` 改造为 `music-service`（后台 + App 一体化业务服务）

## 1. 任务目标

将现有的示例服务 `apps/demo-service` 重命名并升级为 **`apps/music-service`**，定位为一个**集成后台管理（Admin）与客户端（App）接口的真实业务服务**。

同时，它作为当前 **4 服务 + 5 基座包** 架构下的标准业务服务样板，完整示范基于 `a11y-qsl` 风格的日常开发工作流：
- 只从 5 个基座包导入：`@boilerplate/contracts`、`@boilerplate/core`、`@boilerplate/database`、`@boilerplate/storage`、`@boilerplate/notify`；
- 在服务内部使用 `RouterModule` 清晰划分 **Admin** 与 **App** 端路由；
- 统一采用 **Controller + Doc 分离 + DTO + Pipe 校验 + Repository/Entity + Service + i18n JSON** 的模块化写法。

---

## 2. 目标目录结构

```text
apps/music-service/
└── src/
    ├── main.ts                       # bootstrapMicroservice({ serviceName: SERVICE_NAMES.MUSIC, port })
    ├── music-service.module.ts       # 装配 CommonI18nModule / ConfigModule / Database / Storage / Notify / RouterModule
    ├── configs/                      # 服务级配置（按需加载 database/storage/mail/sms）
    ├── languages/
    │   ├── zh-cn/                    # 默认中文（如 music.json / track.json）
    │   └── en/                       # 英文
    ├── router/
    │   ├── router.module.ts          # RouterModule.register：/admin -> RoutesAdminModule，/app -> RoutesAppModule
    │   └── routes/
    │       ├── routes.admin.module.ts  # 后台管理端控制器聚合
    │       └── routes.app.module.ts    # App 客户端控制器聚合
    └── modules/
        ├── health/                   # GET /music/health（不挂 /admin 或 /app 前缀）
        └── <feature>/                # 业务模块（如 track / playlist / artist）
            ├── <feature>.module.ts
            ├── constants/            # *.doc.constant.ts、*.list.constant.ts
            ├── controllers/
            │   ├── <feature>.admin.controller.ts   # /admin/v1/<feature>/*
            │   └── <feature>.app.controller.ts     # /app/v1/<feature>/*
            ├── docs/
            │   ├── <feature>.admin.doc.ts
            │   └── <feature>.app.doc.ts
            ├── dtos/
            │   ├── request/
            │   └── response/
            ├── enums/
            ├── interfaces/
            ├── pipes/                # *.parse.pipe.ts、状态断言 Pipe
            ├── repository/
            │   ├── <feature>.repository.module.ts
            │   ├── entities/<feature>.entity.ts
            │   └── repositories/<feature>.repository.ts
            └── services/
                └── <feature>.service.ts
```

> **路由与双层鉴权映射**：
> - 经 `gateway`（`7002`）转发至 `http://music-service:<port>`：
>   - **`/api/music/admin/*`** → **`authRequired: true`**（Gateway 强制验签 JWT；未登录直接 `401`，不穿透至业务服务）
>   - **`/api/music/app/*`** → **`authRequired: false`**（Gateway 放行；若带合法 Token 仍解析并透传身份头，具体是否需要登录由 `music-service` 控制）
>   - **`/music/health`** → 健康检查（直连探活，不经鉴权）

---

## 2.1 双端鉴权详细设计（Admin 全部登录 / App 部分免登录）

### A. Gateway 层（第一道防线）
在 `apps/gateway/src/gateway.module.ts` 中拆分两条规则（禁止把 `/api/music` 整条设为 `authRequired: false`）：

| 路由前缀 | 目标服务 | `authRequired` | 行为说明 |
|---|---|---|---|
| `/api/music/admin` | `SERVICE_NAMES.MUSIC` | **`true`** | 所有后台接口强制校验 JWT，缺失/失效直接返回 `401` |
| `/api/music/app` | `SERVICE_NAMES.MUSIC` | **`false`** | 放行公开接口；对带 `Authorization` 的请求仍走可选解析或透传，防止未登录拦截公开接口 |

> **防伪造约束**：继续依赖网关现有的 `sanitizeInboundHeaders`，入站时剥离外部伪造的内部身份头（如 `x-user-id`、`x-user-roles` 等），确保 `music-service` 只信任网关签发/透传的上下文。

### B. `music-service` 内部（第二道防线：纵深防御）
1. **Admin 端（`/admin/*`）—— 全部需要登录**
   - 任何 `*.admin.controller.ts` **无例外**挂载类级登录守卫（或通过 `@RequireAdminAuth()` 组合装饰器统一应用，同时预留角色校验 `ADMIN` / `SUPER_ADMIN`）。
   - 未登录或身份上下文缺失 → 返回 `401 Unauthorized`；角色不符（启用 RBAC 后）→ 返回 `403 Forbidden`。
2. **App 端（`/app/*`）—— 部分免登录**
   - **免登录接口（公开）**：如曲目列表、曲目详情、推荐歌单、排行榜、搜索等；使用 `@Public()` 显式标记（或方法级不挂载强制登录守卫），支持“未登录正常浏览，已登录可携带可选用户态（如 `isLiked`）”。
   - **需登录接口（受保护）**：如点赞/收藏、我的歌单、播放记录、评论、上传等；使用 `@RequireAuth()`（或方法级 Guard）强制校验登录态，未登录返回 `401 Unauthorized`。
3. **默认安全原则（Secure by Default）**
   - 推荐在 `music-service` 内实现轻量级鉴权装饰器与 Guard（`src/common/auth/` 或复用 `@boilerplate/core` 规范）：
     - `@Public()`：显式标记免登录（仅用于 App 公开接口与 `/music/health`）
     - Admin 控制器禁止使用 `@Public()`

### C. 验收测试矩阵（必须 100% 覆盖）

| 场景 | 期望结果 |
|---|---|
| Gateway 访问 `/api/music/admin/*`（无 Token） | `401 Unauthorized`（拦截在 Gateway，不打到后端） |
| Gateway 访问 `/api/music/admin/*`（合法 Token） | 转发至 `music-service` 成功响应 |
| Gateway 访问 `/api/music/app/<public>`（无 Token） | 放行至 `music-service` 并返回 `200` |
| `music-service` 访问 `/app/<protected>`（无登录态） | `401 Unauthorized` |
| `music-service` 访问 `/app/<protected>`（有登录态） | `200` 正常返回 |
| `music-service` 访问 `/admin/*`（直连且无登录态，绕过 Gateway） | `401 Unauthorized`（纵深防御生效） |
| 外部请求携带伪造 `x-user-id` 访问 Gateway | 被 `sanitizeInboundHeaders` 剥离 |

---

## 2.2 双端用户模块规划（`modules/user`）

### 设计原则：不重复造认证轮子
- **`identity-service`（7003）** 独占：注册/登录/刷新 Token、密码、JWT 签发、Session 撤销、基础 RBAC 角色与权限。
- **`music-service` 的 `modules/user`** 只负责：**音乐业务视角的扩展用户档案与运营能力**，通过唯一索引 **`userId`**（来自 `identity-service`）关联，**不存密码、不存 Token、不复制登录逻辑**。

### 目录结构（对齐 `a11y-qsl` 范式）

```text
apps/music-service/src/modules/user/
├── user.module.ts
├── constants/
│   ├── user.doc.constant.ts
│   └── user.list.constant.ts
├── controllers/
│   ├── user.admin.controller.ts       # /admin/v1/user/*（全部需要登录）
│   └── user.app.controller.ts         # /app/v1/user/*（部分免登录，部分需登录）
├── docs/
│   ├── user.admin.doc.ts
│   └── user.app.doc.ts
├── dtos/
│   ├── request/                       # 资料修改、偏好设置、状态变更、后台编辑等 DTO
│   └── response/                      # Admin 列表/详情、App 公开主页（脱敏）、App 个人中心 DTO
├── enums/
│   └── user.enum.ts                   # 业务状态（NORMAL / RESTRICTED / BANNED）、音质偏好等
├── interfaces/
│   └── user.service.interface.ts
├── pipes/
│   └── user.parse.pipe.ts             # 按 userId 查询音乐业务用户档案
├── repository/
│   ├── user.repository.module.ts
│   ├── entities/music-user.entity.ts  # userId(unique) / nickname / avatarKey / bio / preferences / stats / status
│   └── repositories/music-user.repository.ts
└── services/
    └── user.service.ts
```

### 接口清单与权限划分

#### A. Admin 端（`/api/music/admin/v1/user/*` — 全部强制登录 + 管理员角色预留）

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| `GET` | `/list` | 登录 + Admin | 分页查询用户列表（关键词、业务状态、时间筛选） |
| `GET` | `/get/:userId` | 登录 + Admin | 查看用户业务档案详情与统计（歌单数、收藏数、听歌时长） |
| `PATCH` | `/status/:userId` | 登录 + Admin | 更新业务状态（如封禁/解封音乐社区权限），可发布审计事件 |
| `PUT` | `/update/:userId` | 登录 + Admin | 管理员修正用户业务档案（昵称、简介、标签等） |
| `DELETE` | `/delete/:userId` | 登录 + Admin | 软删除音乐业务档案（保留审计留痕） |

#### B. App 端（`/api/music/app/v1/user/*` — 公开与受保护混合）

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| `GET` | `/profile/:userId` | **`@Public()` 免登录** | 查看他人公开主页（仅返回脱敏字段：昵称、头像、简介、公开统计，**不返回邮箱/手机号/内部状态**） |
| `GET` | `/me` | **需登录** | 获取当前用户完整音乐档案（首次访问支持自动初始化默认档案 `lazy upsert`） |
| `PUT` | `/me` | **需登录** | 更新当前用户资料（昵称、头像 key、简介、地区等） |
| `POST` | `/me/avatar/presign` | **需登录** | 获取头像上传预签名 URL（直接复用 `@boilerplate/storage`） |
| `PUT` | `/me/preferences` | **需登录** | 更新音乐偏好（音质、语言、自动播放、推荐标签等） |
| `GET` | `/me/stats` | **需登录** | 获取个人听歌/收藏/歌单统计 |

### 数据同步策略
- **默认推荐**：`lazy upsert`（用户首次带着合法 Token 访问 `GET /me` 等接口时，按 `userId` 自动建档，零跨服务强耦合）。
- **可选增强**：通过 `@boilerplate/core` 的 `event-bus` 订阅 `identity-service` 的用户创建/注销事件，做异步建档或状态联动。

### i18n 文案
- 在 `apps/music-service/src/languages/{zh-cn,en}/user.json` 中独立维护 `user.*` 消息键（默认 `zh-cn`），所有 Controller 响应与异常均走 i18n key。

---

## 3. 全仓库待同步清单（已审计）

| 类别 | 文件 | 修改内容 |
|---|---|---|
| 契约与事件 | `packages/contracts/src/constants/services.ts` | `SERVICE_NAMES.DEMO` → `SERVICE_NAMES.MUSIC: "music-service"` |
| 事件默认源 | `packages/core/src/event-bus/event-bus.ts` | 默认 `source` `"demo-service"` → `"music-service"` |
| API 网关 | `apps/gateway/src/gateway.module.ts` | `/api/demo` → `/api/music`、`DEMO_SERVICE_URL` → `MUSIC_SERVICE_URL` |
| 环境与编排 | `.env.example`、`docker-compose.yml` | `DEMO_SERVICE_*` → `MUSIC_SERVICE_*` |
| 启动与构建 | `package.json`、`scripts/dev-all.mjs`、`scripts/build-docker.{ps1,sh}` | `dev:demo` → `dev:music`，服务列表替换 `demo-service` → `music-service` |
| 脚手架 | `scripts/gen-service.mjs` | 更新模板源路径（从 `music-service` 复制或提示） |
| CI/CD | `.github/workflows/docker-release.yml` | matrix 中的 `demo-service` → `music-service`（`health_path: /music/health`） |
| 测试与覆盖 | `vitest.config.mts`、`test/e2e/demo-service.e2e-spec.ts` → `music-service.e2e-spec.ts`、`test/e2e/gateway.e2e-spec.ts`、`test/microservices.spec.ts` | 全部断言与覆盖率路径切换至 `music-service`（保持 **100%** 覆盖率） |
| 规范文档 | `.trellis/spec/backend/directory-structure.md` | `demo-service` → `music-service`（Admin + App 一体化业务服务） |

---

## 4. 实施阶段与待确认项

### 实施阶段
1. **重命名与引用同步**：`apps/demo-service` → `apps/music-service`，同步全仓库引用并确保 100% 门禁全绿。
2. **搭建 Admin + App 双端骨架**：新增 `router/`、`configs/`、`languages/{zh-cn,en}/`、`modules/health/`，完成 `RouterModule` 分组。
3. **接入基座能力并落地首个业务模块**：按需装配 `database` / `storage` / `notify`，并按 `a11y-qsl` 范式落地首个业务模块（待确认具体模块名与字段）。
4. **全量验证**：`pnpm check`、`pnpm typecheck`、`pnpm test:cov`（100%）、`pnpm test:e2e`、`pnpm build` 及 Docker 编译加载校验。

### 待用户确认
1. **端口选择**：沿用 `7006` 还是顺移为 `7005`（目前 `7005` 已因移除 `infra-service` 空出）？
2. **本轮范围**：
   - **A**：先完成重命名 + Admin/App 双端骨架 + 双层鉴权基线 + `health` + 全部测试全绿；
   - **B**：在此基础上直接按 `a11y-qsl` 范式落一个完整示范模块（如 `track` 曲目 CRUD，含封面/音频走 `@boilerplate/storage` 预签名）。
3. **App 端可选登录态**：对于 `/api/music/app/*` 的公开接口，当客户端带了**过期/无效 Token** 时，是直接返回 `401`（提醒前端刷新 Token），还是忽略 Token 当作游客浏览？
