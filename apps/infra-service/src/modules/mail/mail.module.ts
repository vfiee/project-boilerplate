import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { MAIL_PROVIDER } from "./interfaces/mail.provider.interface"
import { LogMailProvider } from "./providers/log-mail.provider"
import { SmtpMailProvider } from "./providers/smtp-mail.provider"
import { MailService } from "./services/mail.service"

@Module({
	imports: [ConfigModule],
	providers: [
		LogMailProvider,
		SmtpMailProvider,
		{
			provide: MAIL_PROVIDER,
			inject: [ConfigService, LogMailProvider, SmtpMailProvider],
			useFactory: (
				configService: ConfigService,
				logProvider: LogMailProvider,
				smtpProvider: SmtpMailProvider
			) => {
				return configService.get<string>("mail.provider") === "smtp"
					? smtpProvider
					: logProvider
			}
		},
		MailService
	],
	exports: [MailService, MAIL_PROVIDER]
})
export class MailModule {}
