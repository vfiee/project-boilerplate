# `@boilerplate/contracts`

跨服务纯契约包（**零运行时依赖**），被全部 5 个微服务依赖。

## 目录结构

```text
src/
├── index.ts                 # 唯一导出入口
├── constants/
│   ├── headers.ts           # CONTEXT_HEADERS（x-trace-id / x-user-id / x-user-roles / x-custom-lang / x-internal-key）
│   ├── i18n.ts              # SUPPORTED_LANGUAGES / SupportedLanguage / DEFAULT_LANGUAGE（默认 zh-cn）
│   ├── services.ts          # SERVICE_NAMES / ServiceName
│   └── topics.ts            # EVENT_TOPICS / EventTopic
├── dto/
│   ├── api-response.ts      # IApiResponse
│   └── storage.ts           # IStoragePresignPutInput / IStoragePresignPutResult
├── enums/
│   └── index.ts             # ROLE_TYPES / ENUM_SEND_EMAIL_PROCESS
└── events/
    └── index.ts             # IEventEnvelope / IUserCreatedEvent / IAuditRecordedEvent / IMailSendEvent / IMessagingSendEvent
```

## 使用示例

```ts
import {
	CONTEXT_HEADERS,
	DEFAULT_LANGUAGE,
	EVENT_TOPICS,
	SERVICE_NAMES,
	type IEventEnvelope,
	type IUserCreatedEvent
} from "@boilerplate/contracts"
```

## 规范约束

- 严禁引入任何运行时框架或数据库 SDK（如 NestJS、Mongoose、`@aws-sdk/*`、`nodemailer`）。
- 外部统一从 `@boilerplate/contracts` 根入口导入，禁止绕过 `src/index.ts` 深层引用。
