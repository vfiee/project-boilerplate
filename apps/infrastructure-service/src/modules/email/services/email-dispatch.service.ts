import { MailService } from "@boilerplate/notify"
import { Injectable } from "@nestjs/common"
import { randomUUID } from "crypto"
import {
	EmailSendBatchRequestDto,
	EmailSendRequestDto,
	EmailSendTemplateRequestDto
} from "../dtos/request/email.send.request.dto"

@Injectable()
export class EmailDispatchService {
	constructor(private readonly mailService: MailService) {}

	private static readonly TEMPLATES = [
		{ name: "welcome", variables: ["name"] },
		{ name: "reset-password", variables: ["name", "code", "expireMinutes"] }
	]

	listTemplates() {
		return { items: EmailDispatchService.TEMPLATES }
	}

	async send(dto: EmailSendRequestDto) {
		const res = await this.mailService.send({
			to: dto.to,
			subject: dto.subject,
			html: dto.html,
			text: dto.text
		})
		return {
			logId: randomUUID(),
			channel: "email",
			provider: res.provider,
			status: "SENT",
			messageId: res.messageId,
			sentAt: new Date().toISOString()
		}
	}

	async sendTemplate(dto: EmailSendTemplateRequestDto) {
		const res = await this.mailService.send({
			to: dto.to,
			subject: dto.subject || dto.template,
			template: dto.template,
			context: dto.variables
		})
		return {
			logId: randomUUID(),
			channel: "email",
			provider: res.provider,
			status: "SENT",
			messageId: res.messageId,
			sentAt: new Date().toISOString()
		}
	}

	async sendBatch(dto: EmailSendBatchRequestDto) {
		const results = await Promise.all(dto.items.map(item => this.send(item)))
		return { items: results }
	}
}
