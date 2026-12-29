import { Module } from "@nestjs/common"
import { SMS_PROVIDER } from "./interfaces/sms.provider.interface"
import { LogSmsProvider } from "./providers/log-sms.provider"
import { SmsService } from "./services/sms.service"

@Module({
	providers: [
		LogSmsProvider,
		{
			provide: SMS_PROVIDER,
			useExisting: LogSmsProvider
		},
		SmsService
	],
	exports: [SmsService, SMS_PROVIDER]
})
export class SmsModule {}
