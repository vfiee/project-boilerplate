import { MailService } from "@boilerplate/notify"
import { Injectable } from "@nestjs/common"
import {
	EmailSendBatchRequestDto,
	EmailSendRequestDto,
	EmailSendTemplateRequestDto
} from "../dtos/request/email.send.request.dto"
import {
	ENUM_NOTIFICATION_CHANNEL,
	ENUM_NOTIFICATION_STATUS
} from "../../notification-log/repository/entities/notification-log.entity"
import { NotificationLogService } from "../../notification-log/services/notification-log.service"

@Injectable()
export class EmailDispatchService {
	constructor(
		private readonly mailService: MailService,
		private readonly notificationLogService: NotificationLogService
	) {}

	private static readonly TEMPLATES = [
		{ name: "welcome", variables: ["name"] },
		{ name: "reset-password", variables: ["name", "code", "expireMinutes"] }
	]

	listTemplates() {
		return { items: EmailDispatchService.TEMPLATES }
	}

	async listLogs(query: { page?: number; perPage?: number; status?: string }) {
		return this.notificationLogService.list(
			ENUM_NOTIFICATION_CHANNEL.EMAIL,
			query
		)
	}

	async getLog(logId: string) {
		return this.notificationLogService.getById(
			ENUM_NOTIFICATION_CHANNEL.EMAIL,
			logId
		)
	}

	async send(dto: EmailSendRequestDto) {
		const start = Date.now()
		const recipient = Array.isArray(dto.to) ? dto.to[0] : dto.to
		try {
			const res = await this.mailService.send({
				to: dto.to,
				subject: dto.subject,
				html: dto.html,
				text: dto.text
			})
			const log = await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.EMAIL,
				biz: dto.biz,
				provider: res.provider,
				recipient,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				durationMs: Date.now() - start
			})
			return {
				logId: log._id,
				channel: "email",
				provider: res.provider,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				sentAt: new Date().toISOString()
			}
		} catch (err: any) {
			await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.EMAIL,
				biz: dto.biz,
				provider: this.mailService.getProvider(),
				recipient,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.FAILED,
				errorMessage: err?.message || "Unknown email error",
				durationMs: Date.now() - start
			})
			throw err
		}
	}

	async sendTemplate(dto: EmailSendTemplateRequestDto) {
		const start = Date.now()
		const recipient = Array.isArray(dto.to) ? dto.to[0] : dto.to
		try {
			const res = await this.mailService.send({
				to: dto.to,
				subject: dto.subject || dto.template,
				template: dto.template,
				context: dto.variables
			})
			const log = await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.EMAIL,
				biz: dto.biz,
				provider: res.provider,
				recipient,
				template: dto.template,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				durationMs: Date.now() - start
			})
			return {
				logId: log._id,
				channel: "email",
				provider: res.provider,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				sentAt: new Date().toISOString()
			}
		} catch (err: any) {
			await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.EMAIL,
				biz: dto.biz,
				provider: this.mailService.getProvider(),
				recipient,
				template: dto.template,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.FAILED,
				errorMessage: err?.message || "Unknown email error",
				durationMs: Date.now() - start
			})
			throw err
		}
	}

	async sendBatch(dto: EmailSendBatchRequestDto) {
		const results = await Promise.all(dto.items.map(item => this.send(item)))
		return { items: results }
	}
}
