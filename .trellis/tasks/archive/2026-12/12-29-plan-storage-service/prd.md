# infrastructure-service（storage + email + sms）详细规划

## 1. 服务定位与边界

- **服务名**：`infrastructure-service`（`apps/infrastructure-service`，端口 `7006`）
- **访问边界（分层放开）**：
  - **`storage/*`（经 Gateway 对外统一放开）**：`/api/infrastructure/storage/*`，强制登录（`GatewayAuthGuard` 校验 `x-user-id`）。所有业务服务零重复封装，前端统一直调；遇到强业务权限场景（如仅 VIP 可传无损音频）再按需由业务服务前置校验后内网调用。
  - **`email/*`、`sms/*` 及 `logs` 查询（全部仅内网）**：类级 `InternalKeyGuard`（`x-internal-key`）保护，或通过 RabbitMQ 消费触发；Gateway **不**对外放行。
  - **`health/{live,ready}`**：`@Public()` 探针。
- **定位**：全平台统一的**基础设施能力服务**，基于 **AWS SDK（`@aws-sdk/client-s3`）** 集中管理所有第三方外部服务凭证（AWS S3、SMTP/SES、短信厂商）与通用 IO 能力；业务服务无需持有任何云厂商 AK/SK。
- **前端直传链路**：前端携带 JWT 调 `/api/infrastructure/storage/presign`（或 `multipart/init`） → 直接 `PUT` 到 AWS S3 → 调 `complete` 确认入库。
- **与公共包的关系**：底层仍复用 `@boilerplate/storage` 与 `@boilerplate/notify` 两个包，`infrastructure-service` 负责把它们统一暴露成 HTTP API + MQ 消费者。

### 规范目录结构（对齐 `directory-structure.md` & `api-guidelines.md`）
```text
apps/infrastructure-service/src/
├── main.ts                                         # bootstrapMicroservice (7006, dev Swagger)
├── infrastructure-service.module.ts
├── configs/
│   ├── index.ts                                    # 统一导出供 ConfigModule.forRoot({ load, isGlobal: true })
│   ├── storage.config.ts                           # registerAs('storage', () => ...) 读取 STORAGE_* 环境变量
│   ├── email.config.ts                             # registerAs('email', () => ...) 读取 MAIL_* 环境变量
│   └── sms.config.ts                               # registerAs('sms', () => ...) 读取 SMS_* 环境变量
├── languages/
│   ├── zh-cn/{storage,email,sms}.json              # 默认 zh-cn
│   └── en/{storage,email,sms}.json
├── router/
│   ├── router.module.ts                            # RouterModule 统一挂载 /，鉴权完全由修饰器/Guard 控制
│   └── routes/
│       └── routes.module.ts                        # 挂载 storage / email / sms / health
└── modules/
    ├── storage/
    │   ├── storage.module.ts
    │   ├── constants/
    │   │   ├── storage.policy.constant.ts
    │   │   └── storage.doc.constant.ts
    │   ├── controllers/
    │   │   └── storage.app.controller.ts
    │   ├── docs/
    │   │   └── storage.app.doc.ts
    │   ├── dtos/
    │   │   ├── request/
    │   │   │   ├── storage.check.request.dto.ts
    │   │   │   ├── storage.presign.request.dto.ts
    │   │   │   ├── storage.multipart.request.dto.ts
    │   │   │   └── storage.batch-url.request.dto.ts
    │   │   └── response/
    │   │       └── storage.file.response.dto.ts
    │   ├── enums/
    │   │   ├── storage.enum.ts
    │   │   └── storage.status-code.enum.ts
    │   ├── pipes/
    │   │   └── storage-file.parse.pipe.ts
    │   ├── repository/
    │   │   ├── storage.repository.module.ts
    │   │   ├── entities/storage-file.entity.ts
    │   │   └── repositories/storage-file.repository.ts
    │   └── services/
    │       └── storage-file.service.ts
    ├── email/
    │   ├── email.module.ts
    │   ├── controllers/email.internal.controller.ts
    │   ├── docs/email.internal.doc.ts
    │   ├── dtos/request/email.send.request.dto.ts
    │   ├── processors/email.processor.ts           # RabbitMQ mail.send 消费 + DLQ
    │   └── services/email-dispatch.service.ts
    ├── sms/
    │   ├── sms.module.ts
    │   ├── controllers/sms.internal.controller.ts
    │   ├── docs/sms.internal.doc.ts
    │   ├── dtos/request/sms.send.request.dto.ts
    │   ├── processors/sms.processor.ts             # RabbitMQ sms.send 消费 + DLQ
    │   └── services/sms-dispatch.service.ts
    └── health/
        ├── health.module.ts
        └── controllers/health.system.controller.ts
```

> **测试文件规范**：单元测试放 `test/infrastructure.*.spec.ts`，E2E 放 `test/e2e/infrastructure-service.e2e-spec.ts`。
> **装饰器规范**：`Doc` → `Response`（含可选 Zod `schema`）→ 鉴权（默认强制登录 / `@Public()` / `InternalKeyGuard`）→ `HttpCode` → HTTP Method。

### ✅ 负责
1. 统一维护存储配置（AK/SK、Endpoint、Region、Bucket、CDN 域名）与邮件/短信厂商凭证
2. 统一维护业务场景策略（`biz` 白名单：大小上限、MIME 类型、扩展名、路径前缀、公开/私有）
3. **全部采用预签名直传**（无服务端代理上传）：前端预签名 `PUT` 直传、大文件分片上传/断点续传、秒传去重
4. 维护文件元数据集合 `StorageFiles`（状态流转、归属人、SHA-256、软删除）
5. 提供统一访问 URL 签发（公开 CDN URL / 私有签名 GET URL）与孤儿分片清理
6. 提供统一的 `email` / `sms` 发送接口（内部 `x-internal-key` 鉴权）与异步事件消费（`mail.send` / `sms.send`），包含重试、死信队列（DLQ）与发送记录

### ❌ 不负责
- 不存业务关联逻辑（如“某个用户的当前头像”“某篇文章的附件”——由业务服务保存 `fileId` / `key` / `url`）
- 不直接对外暴露无鉴权的 `email` / `sms` 发送接口（防止短信/邮件盗刷，仅限内部服务通过 `x-internal-key` 或 MQ 调用）
- 不在 `identity-service` 或 `music-service` 中散落 S3/SMTP/SMS 密钥

---

## 1.5 `email` 与 `sms` 模块详细接口规划（全部仅内网，`InternalKeyGuard` 保护）

> **默认降级策略**：在未配置真实 SMTP / 短信厂商凭证时，自动使用 `@boilerplate/notify` 内置的 `LogMailProvider` / `LogSmsProvider`（打印结构化日志并模拟成功），接口契约与生产完全一致，后续只需补齐环境变量即可无缝切换。

### 1.5.1 `email` 模块接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/email/send` | 发送单封邮件（支持 HTML 正文或指定模板） |
| `POST` | `/email/send-batch` | 批量发送邮件（单次上限 100 封，支持逐条返回结果） |
| `POST` | `/email/send-template` | 基于模板 ID 发送邮件（复用 `@boilerplate/notify` 模板） |
| `GET` | `/email/templates` | 查询当前已注册的邮件模板列表及必填变量 |
| `GET` | `/email/logs` | 分页查询邮件发送记录（支持按状态、收件人脱敏关键词、时间筛选） |
| `GET` | `/email/logs/:logId` | 查询单条邮件发送详情（用于排查失败原因） |

**核心请求示例：`POST /email/send`**
```json
{
  "to": ["user@example.com"],
  "cc": [],
  "subject": "欢迎加入",
  "html": "<p>你好</p>",
  "text": "你好",
  "biz": "auth.welcome",
  "idempotencyKey": "welcome-user-123"
}
```

**核心请求示例：`POST /email/send-template`**
```json
{
  "to": "user@example.com",
  "template": "reset-password",
  "variables": {
    "name": "张三",
    "code": "123456",
    "expireMinutes": 10
  },
  "biz": "auth.resetPassword",
  "idempotencyKey": "reset-user-123-1735468800"
}
```

**MQ 异步消费**：
- 队列 / Topic：`mail.send`（失败指数退避重试 3 次，耗尽进入死信队列 `mail.send.dlq`）

### 1.5.2 `sms` 模块接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/sms/send` | 发送单条文本/模板短信 |
| `POST` | `/sms/send-code` | 发送验证码短信（内置 Redis 60s 冷却与单日上限风控） |
| `POST` | `/sms/send-batch` | 批量发送模板短信（单次上限 100 个手机号） |
| `GET` | `/sms/templates` | 查询当前已注册的短信模板列表及必填变量 |
| `GET` | `/sms/logs` | 分页查询短信发送记录（手机号脱敏） |
| `GET` | `/sms/logs/:logId` | 查询单条短信发送详情 |

**核心请求示例：`POST /sms/send`**
```json
{
  "phone": "+8613800000000",
  "templateId": "SMS_NOTIFY_001",
  "params": {
    "orderNo": "202612290001"
  },
  "signName": "默认签名",
  "biz": "order.notify",
  "idempotencyKey": "sms-order-202612290001"
}
```

**核心请求示例：`POST /sms/send-code`**
```json
{
  "phone": "+8613800000000",
  "scene": "login",
  "code": "482910",
  "expireSeconds": 300,
  "clientIp": "203.0.113.10"
}
```
- **风控规则**：按手机号 60 秒冷却、单手机号单日默认上限 10 条、按 `clientIp` 每分钟限流；触发限流返回 `429`。
- **职责边界**：`infrastructure-service` 只负责**发送与限流**；验证码的生成与核验由业务/认证服务（如 `identity-service`）负责。

**MQ 异步消费**：
- 队列 / Topic：`sms.send`（失败指数退避重试 3 次，耗尽进入死信队列 `sms.send.dlq`）

### 1.5.3 统一响应与记录模型：`NotificationLogs`（MongoDB）

**同步发送统一响应 `{ data }`**：
```json
{
  "logId": "uuid",
  "channel": "email",
  "provider": "log",
  "status": "SENT",
  "messageId": "provider-msg-id",
  "sentAt": "2026-12-29T10:00:00.000Z"
}
```

**`NotificationLogs` 核心字段**：
- `_id`（UUID）、`channel`（`email | sms`）、`biz`、`provider`（`log | smtp | ses | aliyun | tencent`）
- `recipientMasked`（脱敏收件人/手机号，如 `u***@example.com` / `138****0000`）
- `template`、`idempotencyKey`（稀疏唯一索引，防重复发送）
- `status`（`PENDING | SENT | FAILED | RATE_LIMITED`）、`messageId`、`errorMessage`、`durationMs`、`createdAt`

> 以下第 2~7 节为 `storage` 模块（`/storage/*`）的详细设计。

---

## 2. 上传场景矩阵与选型建议

| 场景 | 文件大小 | 推荐方案 | 优点 |
| --- | --- | --- | --- |
| **小/中小文件（前端直传）** | ≤ 20 MB（或 100 MB） | `POST /storage/presign` → 前端 PUT S3 → `POST /storage/presign/complete` | 零服务端带宽占用，统一协议，最适合头像、封面、文档 |
| **大文件 / 弱网 / 断点续传** | > 20 MB ~ 数 GB | Multipart：`init` → 批量 `parts/presign` → PUT 各分片 → `complete`（支持 `parts` 续传与 `abort` 取消） | 支持暂停恢复、分片失败单传、并发加速、内存零压力 |
| **秒传（去重）** | 任意 | 上传前先带 `sha256` 调 `POST /storage/check` 或在 `presign`/`init` 中携带 `sha256` | 命中已上传 `READY` 文件时直接返回复用记录，跳过实际传输 |
| **私有文件访问** | 任意 | `GET /storage/files/:id/url` 或 `POST /storage/files/batch-url` | 统一签发有时效的签名 GET URL，防止越权直链 |
| **临时文件 / 取消上传** | 任意 | `POST /storage/multipart/abort` + 定时任务清理 `UPLOADING` 超时记录 | 避免 S3 产生孤儿分片费用 |

> **关键设计**：**取消服务端代理上传**，所有文件统一走 AWS S3 预签名直传 + `complete` 确认，服务端不接收文件流、不占用带宽与内存；`complete` 时服务端调用 S3 `headObject` 校验文件真实存在、实际大小与 ETag。

---

## 3. 业务场景策略（`STORAGE_POLICIES`）

所有上传接口都必须指定 `biz`（业务场景），服务端按策略强制校验，**前端不可随意指定 Bucket 或路径**：

| `biz` | 访问级别 | 最大大小 | 允许 MIME | Key 模板 |
| --- | --- | --- | --- | --- |
| `avatar` | `public` | 5 MB | `image/jpeg`, `image/png`, `image/webp` | `public/avatar/{userId}/{yyyyMM}/{uuid}.{ext}` |
| `cover` | `public` | 10 MB | `image/jpeg`, `image/png`, `image/webp` | `public/cover/{userId}/{yyyyMM}/{uuid}.{ext}` |
| `audio` | `private` | 500 MB | `audio/mpeg`, `audio/flac`, `audio/wav`, `audio/mp4` | `private/audio/{userId}/{yyyyMM}/{uuid}.{ext}` |
| `video` | `private` | 2 GB | `video/mp4`, `video/quicktime`, `video/webm` | `private/video/{userId}/{yyyyMM}/{uuid}.{ext}` |
| `document` | `private` | 50 MB | `application/pdf`, Office 文档, `text/plain` | `private/doc/{userId}/{yyyyMM}/{uuid}.{ext}` |
| `common` | `private` | 20 MB | 常用图片/文档/压缩包（禁止可执行文件） | `private/common/{userId}/{yyyyMM}/{uuid}.{ext}` |

---

## 4. 数据模型：`StorageFiles`（MongoDB）

```ts
export enum ENUM_STORAGE_FILE_STATUS {
  PENDING = "PENDING",       // 已签发 presign / init，等待上传
  UPLOADING = "UPLOADING",   // 分片上传中
  READY = "READY",           // 上传完成且服务端校验通过
  ABORTED = "ABORTED",       // 用户取消
  FAILED = "FAILED",         // 校验失败/异常
  EXPIRED = "EXPIRED"        // 超时未完成，待/已清理
}
```

| 字段 | 类型 | 索引 | 说明 |
| --- | --- | --- | --- |
| `_id` | `string` (UUID) | PK | 文件唯一 ID（业务服务推荐存此 ID 或 `key`） |
| `biz` | `string` | index | 业务场景（如 `avatar`、`audio`） |
| `ownerId` | `string` | index | 上传者 `userId`（来自网关鉴权上下文） |
| `driver` | `"s3" \| "local"` | - | 存储驱动 |
| `bucket` | `string` | - | Bucket 名 |
| `key` | `string` | unique | 对象存储 Key |
| `access` | `"public" \| "private"` | - | 访问级别 |
| `originalName` | `string` | - | 原始文件名（仅展示，不拼进 `key`） |
| `mime` | `string` | - | MIME 类型 |
| `extension` | `string` | - | 小写扩展名（无点） |
| `size` | `number` | - | 字节数 |
| `sha256` | `string?` | index | 内容摘要（用于秒传与完整性校验） |
| `etag` | `string?` | - | S3 返回的 ETag |
| `status` | `ENUM_STORAGE_FILE_STATUS` | index | 文件状态 |
| `uploadMode` | `"proxy" \| "presign" \| "multipart"` | - | 上传方式 |
| `uploadId` | `string?` | sparse | S3 Multipart UploadId |
| `partSize` | `number?` | - | 分片大小（字节，默认 5 MB，最大 10000 片） |
| `totalParts` | `number?` | - | 预计总分片数 |
| `expiresAt` | `Date?` | index | 未完成上传的过期时间（TTL / 定时清理） |
| `deleted` | `boolean` | index | 软删除标记 |

---

## 5. REST API 设计（`storage` 经 Gateway 强制登录，`/api/infrastructure/storage/*`）

`storage/*` 经 Gateway 对外开放，默认强制登录（`GatewayAuthGuard` 校验 `x-user-id`）；`email/*` 与 `sms/*` 由 `InternalKeyGuard` 保护且不经 Gateway 放行；请求与响应统一走 **Zod 校验** 与 **Swagger 文档（仅非生产环境启用）**。

> **对外放开 `storage` 的 6 条安全底线**：
> 1. **Gateway 强鉴权**：所有 `storage/*` 必须经 JWT 验签注入 `x-user-id`，禁止匿名签发预签名 URL。
> 2. **严格 `biz` 白名单**：禁止前端自定义 `bucket` / `key` / `acl`；`key` 固定由服务端按 `{access}/{biz}/{userId}/{yyyyMM}/{uuid}.{ext}` 生成。
> 3. **预签名强绑定**：签发 PUT 时绑定 `Content-Type` + `Content-Length` + 短有效期（5~10 分钟），并在 `complete` 时用 `headObject` 核对真实大小。
> 4. **限流与配额**：按 `userId` 限制签发频率（如 20 次/分钟）与单日总容量配额，防止恶意刷 S3 账单。
> 5. **归属校验**：`complete` / `parts` / `abort` / `delete` / 私有 `url` 一律校验 `ownerId === req.user.userId`。
> 6. **Bucket 安全**：S3 Bucket CORS 仅放行自有域名；禁止 `text/html` / `image/svg+xml` 等可触发 XSS 的类型公开内联访问；私有文件仅返回短时效签名 GET。

### 5.1 上传前检查 / 秒传
- **`POST /storage/check`**
  - 入参：`{ biz, filename, size, mime, sha256 }`
  - 出参：
    - 命中秒传：`{ exists: true, file: { id, key, url, size, mime, status: "READY" } }`
    - 未命中：`{ exists: false, recommendedMode: "presign" | "multipart", partSize }`

### 5.2 前端直传（单文件预签名 PUT）
- **`POST /storage/presign`**
  - 入参：`{ biz, filename, size, mime, sha256? }`
  - 行为：若带 `sha256` 且命中秒传则直接返回 `instant: true, file`；否则创建 `StorageFiles(status=PENDING)` 并返回预签名 PUT URL
  - 出参：`{ fileId, uploadUrl, method: "PUT", headers, key, expiredIn, instant: false }`
- **`POST /storage/presign/complete`**
  - 入参：`{ fileId }`
  - 行为：调用 S3 `headObject(key)` 校验文件存在、实际大小匹配策略 → 更新状态为 `READY` 并记录 `etag`
  - 出参：`{ id, key, url, size, mime, etag, status: "READY" }`

### 5.4 大文件分片上传 / 断点续传（Multipart）
- **`POST /storage/multipart/init`**
  - 入参：`{ biz, filename, size, mime, sha256?, partSize? }`
  - 校验：自动计算合理 `partSize`（≥ 5 MB，确保 `ceil(size / partSize) <= 10000`）
  - 出参：`{ fileId, uploadId, key, partSize, totalParts, instant: false }`（或秒传直接返回 `READY` 文件）
- **`POST /storage/multipart/parts/presign`**
  - 入参：`{ fileId, partNumbers: number[] }`（支持批量一次签发多片，减少 RTT）
  - 出参：`{ parts: [{ partNumber, uploadUrl, expiredIn }] }`
- **`GET /storage/multipart/:fileId/parts`**
  - 行为：调用 S3 `ListParts`，返回已成功上传的分片列表（`partNumber`、`etag`、`size`），供前端**断点续传**
- **`POST /storage/multipart/complete`**
  - 入参：`{ fileId, parts: [{ partNumber, etag }] }`（服务端按 `partNumber` 升序排列）
  - 行为：调用 S3 `CompleteMultipartUpload` → 更新 `StorageFiles(status=READY)`
  - 出参：`{ id, key, url, size, mime, etag, status: "READY" }`
- **`POST /storage/multipart/abort`**
  - 入参：`{ fileId }`
  - 行为：调用 S3 `AbortMultipartUpload` → 更新 `StorageFiles(status=ABORTED)`

### 5.5 读取与管理
- **`GET /storage/files/:fileId`** — 查询文件元信息（仅归属者或公开文件）
- **`GET /storage/files/:fileId/url`** — 获取访问地址（公开文件返回永久 CDN URL，私有文件返回限时签名 GET URL，默认 1 小时）
- **`POST /storage/files/batch-url`** — 批量换取访问 URL（供业务服务渲染列表，如头像/封面批量回显，上限 100 条）
- **`DELETE /storage/files/:fileId`** — 逻辑删除本人文件（物理删除交给异步清理任务，避免误删）

### 5.6 内部接口 & 健康检查
- **`GET /health/live`** / **`GET /health/ready`**（`@Public()`）
- 预留 `x-internal-key` 保护的内部批量查询/删除接口，供其他微服务按需调用

---

## 6. `@boilerplate/storage` SDK 需扩展的能力

现有 `IStorageProvider` 已有：`upload`、`delete`、`exists`、`getSignedUrl`、`presignPutItem`。需补充：

1. `headObject(key): Promise<{ size: number; etag?: string; contentType?: string } | null>`
2. `createMultipartUpload({ key, contentType }): Promise<{ uploadId: string }>`
3. `presignUploadPart({ key, uploadId, partNumber, expiresInSeconds? }): Promise<{ uploadUrl: string; expiredIn: number }>`
4. `listParts({ key, uploadId }): Promise<Array<{ partNumber: number; etag: string; size: number }>>`
5. `completeMultipartUpload({ key, uploadId, parts }): Promise<{ etag?: string }>`
6. `abortMultipartUpload({ key, uploadId }): Promise<void>`
7. **Local 驱动兼容**：开发环境无 S3 时，可在本地临时目录模拟分片暂存与合并（或仅用于单测/本地调试，生产环境强制 S3）。

---

## 7. 安全与稳定性要点

1. **禁止前端自定义 `key` / `bucket`**：所有路径由服务端按 `biz` 模板 + UUID 生成，杜绝路径穿越与覆盖他人文件。
2. **预签名强制约束**：签发 PUT 时绑定 `Content-Type` 与 `Content-Length`，并在 `complete` 时用 `headObject` 二次核对真实大小。
3. **防恶意文件**：校验扩展名 + MIME 白名单；小文件代理上传增加文件头魔数校验（如 PNG/JPEG/PDF）；禁止 `text/html` / `image/svg+xml` / 可执行文件直接公开内联渲染。
4. **归属校验**：`complete` / `parts/presign` / `abort` / `delete` / 私有 `url` 均校验 `file.ownerId === req.user.userId`。
5. **孤儿清理**：定时任务扫描 `status in (PENDING, UPLOADING)` 且超过 `expiresAt`（如 24h）的记录，调用 `abortMultipartUpload` 并标记 `EXPIRED`。
6. **秒传安全注意**：秒传时仍需校验 `biz` 策略与权限；不同用户命中同一 `sha256` 物理对象时，**新建一条归属当前用户的 `StorageFiles` 记录（共享 `key`）**，删除时仅当引用归零才物理删对象（或仅软删）。

---

## 8. 分阶段落地计划

- **Phase 1（核心可用）**：
  - 扩展 `@boilerplate/storage`（`headObject` + Multipart 5 个方法）与 `@boilerplate/contracts`（`SERVICE_NAMES.INFRASTRUCTURE`）
  - 搭建 `apps/infrastructure-service`（`7006`）+ Gateway `/api/infrastructure` 路由 + `StorageFiles` 表
  - 落地 `biz` 策略中心、`POST /storage/presign` + `complete`（AWS SDK 预签名直传）、`GET /storage/files/:id/url`
  - 落地 `email` / `sms` 内部接口（`InternalKeyGuard`）与 RabbitMQ 消费（`mail.send` / `sms.send`）
- **Phase 2（大文件与断点续传）**：
  - 落地 `multipart/init`、`parts/presign`、`GET /:fileId/parts`、`complete`、`abort`
  - 补充 `POST /storage/check` 与 `sha256` 秒传复用
- **Phase 3（运维与收口）**：
  - 孤儿分片/过期文件定时清理任务
  - 移除 `music-service` 中重复的 `POST /app/profile/me/avatar/presign`
  - 接入 `dev-all.mjs`、`docker-compose.yml`、`.vscode/launch.json`、CI 与 E2E 测试

---

## 9. 存储配置（AWS S3 SDK）

统一通过 `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` 接入 AWS S3（本地无 AWS 凭证时自动回退 `@boilerplate/storage` 的 `local` 驱动用于单测与开发）：

```env
STORAGE_DRIVER=s3
STORAGE_S3_REGION=ap-southeast-1
STORAGE_S3_BUCKET=app-storage
STORAGE_S3_ACCESS_KEY=<your-access-key>
STORAGE_S3_SECRET_KEY=<your-secret-key>
STORAGE_S3_ENDPOINT=                  # AWS 官方留空；兼容协议时可选填
STORAGE_S3_FORCE_PATH_STYLE=false
STORAGE_CDN_BASE_URL=https://cdn.example.com
```
