import { Inject, Injectable } from "@nestjs/common"
import {
	ISmsPayload,
	ISmsProvider,
	ISmsResult,
	SMS_PROVIDER
} from "../interfaces/sms.provider.interface"

@Injectable()
export class SmsService {
	constructor(
		@Inject(SMS_PROVIDER)
		private readonly provider: ISmsProvider
	) {}

	getProvider(): "log" | "pinpoint" | "aliyun" {
		return this.provider.provider
	}

	send(payload: ISmsPayload): Promise<ISmsResult> {
		return this.provider.send(payload)
	}

	sendBatch(payloads: ISmsPayload[]): Promise<ISmsResult[]> {
		return this.provider.sendBatch(payloads)
	}
}
