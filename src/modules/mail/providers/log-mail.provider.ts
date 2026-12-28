import { Injectable, Logger } from "@nestjs/common"
import {
	IMailMessage,
	IMailProvider,
	IMailResult
} from "src/modules/mail/interfaces/mail.provider.interface"

@Injectable()
export class LogMailProvider implements IMailProvider {
	readonly provider = "log" as const
	private readonly logger = new Logger(LogMailProvider.name)

	async send(message: IMailMessage): Promise<IMailResult> {
		this.logger.log(
			`[Mail:Log] to=${Array.isArray(message.to) ? message.to.join(",") : message.to} subject="${message.subject}" template=${message.template || "none"}`
		)
		return {
			accepted: true,
			provider: this.provider,
			messageId: `log-${Date.now()}`
		}
	}
}
