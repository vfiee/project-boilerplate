import { Inject, Injectable } from "@nestjs/common"
import {
	IMailMessage,
	IMailProvider,
	IMailResult,
	MAIL_PROVIDER
} from "src/modules/mail/interfaces/mail.provider.interface"

@Injectable()
export class MailService {
	constructor(
		@Inject(MAIL_PROVIDER)
		private readonly provider: IMailProvider
	) {}

	getProvider(): "smtp" | "log" | "ses" {
		return this.provider.provider
	}

	send(message: IMailMessage): Promise<IMailResult> {
		return this.provider.send(message)
	}
}
