import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import nodemailer, { Transporter } from "nodemailer"
import {
	IMailMessage,
	IMailProvider,
	IMailResult
} from "src/modules/mail/interfaces/mail.provider.interface"

@Injectable()
export class SmtpMailProvider implements IMailProvider {
	readonly provider = "smtp" as const
	private readonly from: string
	private readonly transporter: Transporter

	constructor(private readonly configService: ConfigService) {
		this.from =
			this.configService.get<string>("mail.from") || "noreply@example.com"
		this.transporter = nodemailer.createTransport({
			host: this.configService.get<string>("mail.smtp.host") || "127.0.0.1",
			port: this.configService.get<number>("mail.smtp.port") || 587,
			secure: Boolean(this.configService.get<boolean>("mail.smtp.secure")),
			auth: {
				user: this.configService.get<string>("mail.smtp.user") || "",
				pass: this.configService.get<string>("mail.smtp.pass") || ""
			}
		})
	}

	async send(message: IMailMessage): Promise<IMailResult> {
		const info = await this.transporter.sendMail({
			from: this.from,
			to: message.to,
			subject: message.subject,
			text: message.text,
			html: message.html
		})
		return {
			accepted: true,
			provider: this.provider,
			messageId: info.messageId
		}
	}
}
