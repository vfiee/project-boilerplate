# `@boilerplate/notify`

统一对外消息通知基座包，包含邮件（`mail`：`log` / `smtp` + Handlebars 模板）与短信（`sms`：`log` / 可扩展云厂商）。

## 快速接入

```ts
import { ConfigModule } from "@nestjs/config"
import { Module } from "@nestjs/common"
import { NotifyModule, mailConfig, smsConfig } from "@boilerplate/notify"

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true, load: [mailConfig, smsConfig] }),
		NotifyModule
	]
})
export class AppModule {}
```

也可单独引入 `MailModule` 或 `SmsModule`。
