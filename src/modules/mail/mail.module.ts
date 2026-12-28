import { Module } from "@nestjs/common"
import { MAIL_PROVIDER } from "src/modules/mail/interfaces/mail.provider.interface"
import { LogMailProvider } from "src/modules/mail/providers/log-mail.provider"
import { MailService } from "src/modules/mail/services/mail.service"

@Module({
	providers: [
		LogMailProvider,
		{
			provide: MAIL_PROVIDER,
			useExisting: LogMailProvider
		},
		MailService
	],
	exports: [MailService, MAIL_PROVIDER]
})
export class MailModule {}
