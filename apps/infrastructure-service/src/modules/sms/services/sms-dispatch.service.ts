import { SmsService } from "@boilerplate/notify"
import { Injectable } from "@nestjs/common"
import { randomUUID } from "crypto"
import {
	SmsSendBatchRequestDto,
	SmsSendCodeRequestDto,
	SmsSendRequestDto
} from "../dtos/request/sms.send.request.dto"

@Injectable()
export class SmsDispatchService {
	constructor(private readonly smsService: SmsService) {}

	private static readonly TEMPLATES = [
		{ name: "SMS_VERIFY_CODE", variables: ["code", "expireMinutes"] },
		{ name: "SMS_NOTIFY_001", variables: ["content"] }
	]

	listTemplates() {
		return { items: SmsDispatchService.TEMPLATES }
	}

	async send(dto: SmsSendRequestDto) {
		const res = await this.smsService.send({
			to: dto.phone,
			content: dto.content || dto.templateId || "",
			templateId: dto.templateId,
			params: dto.params
		})
		return {
			logId: randomUUID(),
			channel: "sms",
			provider: res.provider,
			status: "SENT",
			messageId: res.messageId,
			sentAt: new Date().toISOString()
		}
	}

	async sendCode(dto: SmsSendCodeRequestDto) {
		const expireMinutes = Math.max(
			1,
			Math.round((dto.expireSeconds ?? 300) / 60)
		)
		const res = await this.smsService.send({
			to: dto.phone,
			content: `[${dto.scene}] Your verification code is ${dto.code}, valid for ${expireMinutes} min.`,
			templateId: "SMS_VERIFY_CODE",
			params: { code: dto.code, expireMinutes: String(expireMinutes) }
		})
		return {
			logId: randomUUID(),
			channel: "sms",
			provider: res.provider,
			status: "SENT",
			messageId: res.messageId,
			sentAt: new Date().toISOString()
		}
	}

	async sendBatch(dto: SmsSendBatchRequestDto) {
		const results = await Promise.all(dto.items.map(item => this.send(item)))
		return { items: results }
	}
}
