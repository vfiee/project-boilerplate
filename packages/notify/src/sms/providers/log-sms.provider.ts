import { Injectable, Logger } from "@nestjs/common"
import {
	ISmsPayload,
	ISmsProvider,
	ISmsResult
} from "../interfaces/sms.provider.interface"

@Injectable()
export class LogSmsProvider implements ISmsProvider {
	readonly provider = "log" as const
	private readonly logger = new Logger(LogSmsProvider.name)

	async send(payload: ISmsPayload): Promise<ISmsResult> {
		this.logger.log(
			`[Sms:Log] to=${payload.to} content="${payload.content}" template=${payload.templateId || "none"}`
		)
		return {
			accepted: true,
			provider: this.provider,
			messageId: `sms-log-${Date.now()}`
		}
	}

	async sendBatch(payloads: ISmsPayload[]): Promise<ISmsResult[]> {
		return Promise.all(payloads.map(p => this.send(p)))
	}
}
