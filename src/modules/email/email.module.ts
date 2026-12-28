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
				const { host, port, secure, auth } =
					configService.get("email.transport") || {}
				const fromEmail = configService.get("email.fromEmail")
				return {
					transport: {
						host,
						port,
						secure,
						auth: {
							user: auth.user,
							pass: auth.pass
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
