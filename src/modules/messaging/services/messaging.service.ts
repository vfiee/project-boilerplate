import { Inject, Injectable } from "@nestjs/common"
import {
	IMessagingPayload,
	IMessagingProvider,
	IMessagingResult,
	MESSAGING_PROVIDER
} from "src/modules/messaging/interfaces/messaging.provider.interface"

@Injectable()
export class MessagingService {
	constructor(
		@Inject(MESSAGING_PROVIDER)
		private readonly provider: IMessagingProvider
	) {}

	getProvider(): "log" | "pinpoint" | "aliyun" {
		return this.provider.provider
	}

	send(payload: IMessagingPayload): Promise<IMessagingResult> {
		return this.provider.send(payload)
	}

	sendBatch(payloads: IMessagingPayload[]): Promise<IMessagingResult[]> {
		return this.provider.sendBatch(payloads)
	}
}
