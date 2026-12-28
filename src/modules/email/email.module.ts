import { MailerModule } from "@nestjs-modules/mailer"
import { HandlebarsAdapter } from "@nestjs-modules/mailer/dist/adapters/handlebars.adapter"
import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { join } from "path"
import { EmailService } from "src/modules/email/services/email.service"

@Module({
	imports: [
		MailerModule.forRootAsync({
			imports: [ConfigModule],
			inject: [ConfigService],
			useFactory: (configService: ConfigService) => {
				const smtp = configService.get("mail.smtp") || {}
				const { host, port, secure, auth } =
					configService.get("email.transport") || {}
				const fromEmail =
					configService.get("email.fromEmail") ||
					configService.get("mail.from") ||
					"noreply@example.com"
				return {
					transport: {
						host: host || smtp.host || "127.0.0.1",
						port: port || smtp.port || 587,
						secure: secure ?? smtp.secure ?? false,
						auth: {
							user: auth?.user || smtp.user || "",
							pass: auth?.pass || smtp.pass || ""
						}
					},
					defaults: { from: fromEmail },
					template: {
						dir: join(process.cwd(), "src/templates"),
						adapter: new HandlebarsAdapter(),
						options: {
							strict: true
						}
					}
				}
			}
		})
	],
	providers: [EmailService],
	exports: [EmailService]
})
export class EmailModule {}
