import { SmsService } from "@boilerplate/notify"
import { HttpException, HttpStatus, Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import {
	SmsSendBatchRequestDto,
	SmsSendCodeRequestDto,
	SmsSendRequestDto
} from "../dtos/request/sms.send.request.dto"
import {
	ENUM_NOTIFICATION_CHANNEL,
	ENUM_NOTIFICATION_STATUS
} from "../../notification-log/repository/entities/notification-log.entity"
import { NotificationLogService } from "../../notification-log/services/notification-log.service"

@Injectable()
export class SmsDispatchService {
	private readonly cooldownSeconds: number
	private readonly dailyLimit: number
	private readonly lastSentAt = new Map<string, number>()
	private readonly dailyCounts = new Map<string, number>()

	constructor(
		private readonly smsService: SmsService,
		private readonly notificationLogService: NotificationLogService,
		private readonly configService: ConfigService
	) {
		this.cooldownSeconds =
			this.configService.get<number>("sms.cooldownSeconds") || 60
		this.dailyLimit = this.configService.get<number>("sms.dailyLimit") || 10
	}

	private static readonly TEMPLATES = [
		{ name: "SMS_VERIFY_CODE", variables: ["code", "expireMinutes"] },
		{ name: "SMS_NOTIFY_001", variables: ["content"] }
	]

	private getDayKey(phone: string): string {
		const day = new Date().toISOString().slice(0, 10)
		return `${phone}:${day}`
	}

	private async enforceCodeRateLimit(phone: string, scene: string) {
		const now = Date.now()
		const prev = this.lastSentAt.get(phone) ?? 0
		if (now - prev < this.cooldownSeconds * 1000) {
			await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.SMS,
				biz: `sms.code.${scene}`,
				provider: this.smsService.getProvider(),
				recipient: phone,
				template: "SMS_VERIFY_CODE",
				status: ENUM_NOTIFICATION_STATUS.RATE_LIMITED,
				errorMessage: `Cooldown active (${this.cooldownSeconds}s)`,
				durationMs: 0
			})
			throw new HttpException(
				`SMS rate limit: wait ${this.cooldownSeconds}s before retrying`,
				HttpStatus.TOO_MANY_REQUESTS
			)
		}

		const dayKey = this.getDayKey(phone)
		const count = this.dailyCounts.get(dayKey) ?? 0
		if (count >= this.dailyLimit) {
			await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.SMS,
				biz: `sms.code.${scene}`,
				provider: this.smsService.getProvider(),
				recipient: phone,
				template: "SMS_VERIFY_CODE",
				status: ENUM_NOTIFICATION_STATUS.RATE_LIMITED,
				errorMessage: `Daily limit reached (${this.dailyLimit})`,
				durationMs: 0
			})
			throw new HttpException(
				`SMS daily limit (${this.dailyLimit}) exceeded`,
				HttpStatus.TOO_MANY_REQUESTS
			)
		}
		this.lastSentAt.set(phone, now)
		this.dailyCounts.set(dayKey, count + 1)
	}

	listTemplates() {
		return { items: SmsDispatchService.TEMPLATES }
	}

	async listLogs(query: { page?: number; perPage?: number; status?: string }) {
		return this.notificationLogService.list(
			ENUM_NOTIFICATION_CHANNEL.SMS,
			query
		)
	}

	async getLog(logId: string) {
		return this.notificationLogService.getById(
			ENUM_NOTIFICATION_CHANNEL.SMS,
			logId
		)
	}

	async send(dto: SmsSendRequestDto) {
		const start = Date.now()
		try {
			const res = await this.smsService.send({
				to: dto.phone,
				content: dto.content || dto.templateId || "",
				templateId: dto.templateId,
				params: dto.params
			})
			const log = await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.SMS,
				biz: dto.biz,
				provider: res.provider,
				recipient: dto.phone,
				template: dto.templateId,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				durationMs: Date.now() - start
			})
			return {
				logId: log._id,
				channel: "sms",
				provider: res.provider,
				status: ENUM_NOTIFICATION_STATUS.SENT,
				messageId: res.messageId,
				sentAt: new Date().toISOString()
			}
		} catch (err: any) {
			await this.notificationLogService.record({
				channel: ENUM_NOTIFICATION_CHANNEL.SMS,
				biz: dto.biz,
				provider: this.smsService.getProvider(),
				recipient: dto.phone,
				template: dto.templateId,
				idempotencyKey: dto.idempotencyKey,
				status: ENUM_NOTIFICATION_STATUS.FAILED,
				errorMessage: err?.message || "Unknown sms error",
				durationMs: Date.now() - start
			})
			throw err
		}
	}

	async sendCode(dto: SmsSendCodeRequestDto) {
		await this.enforceCodeRateLimit(dto.phone, dto.scene)
		const start = Date.now()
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
		const log = await this.notificationLogService.record({
			channel: ENUM_NOTIFICATION_CHANNEL.SMS,
			biz: `sms.code.${dto.scene}`,
			provider: res.provider,
			recipient: dto.phone,
			template: "SMS_VERIFY_CODE",
			status: ENUM_NOTIFICATION_STATUS.SENT,
			messageId: res.messageId,
			durationMs: Date.now() - start
		})
		return {
			logId: log._id,
			channel: "sms",
			provider: res.provider,
			status: ENUM_NOTIFICATION_STATUS.SENT,
			messageId: res.messageId,
			sentAt: new Date().toISOString()
		}
	}

	async sendBatch(dto: SmsSendBatchRequestDto) {
		const results = await Promise.all(dto.items.map(item => this.send(item)))
		return { items: results }
	}
}
