import { Injectable, Logger } from "@nestjs/common"
import {
	IMessagingPayload,
	IMessagingProvider,
	IMessagingResult
} from "src/modules/messaging/interfaces/messaging.provider.interface"

@Injectable()
export class LogMessagingProvider implements IMessagingProvider {
	readonly provider = "log" as const
	private readonly logger = new Logger(LogMessagingProvider.name)

	async send(payload: IMessagingPayload): Promise<IMessagingResult> {
		this.logger.log(
			`[Messaging:Log] to=${payload.to} content="${payload.content}" template=${payload.templateId || "none"}`
		)
		return {
			accepted: true,
			provider: this.provider,
			messageId: `msg-log-${Date.now()}`
		}
	}

	async sendBatch(payloads: IMessagingPayload[]): Promise<IMessagingResult[]> {
		return Promise.all(payloads.map(p => this.send(p)))
	}
}
