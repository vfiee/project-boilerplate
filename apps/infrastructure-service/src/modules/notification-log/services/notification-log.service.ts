import { Injectable, NotFoundException } from "@nestjs/common"
import {
	ENUM_NOTIFICATION_CHANNEL,
	ENUM_NOTIFICATION_STATUS,
	NotificationLogEntity
} from "../repository/entities/notification-log.entity"
import { NotificationLogRepository } from "../repository/repositories/notification-log.repository"

export function maskEmail(email: string): string {
	const [local, domain] = email.split("@")
	if (!domain) return "***"
	const visible = local.length <= 2 ? local[0] || "*" : local.slice(0, 2)
	return `${visible}***@${domain}`
}

export function maskPhone(phone: string): string {
	const digits = phone.replace(/\s+/g, "")
	if (digits.length < 7) return "***"
	return `${digits.slice(0, 3)}****${digits.slice(-4)}`
}

export interface IRecordNotificationInput {
	channel: ENUM_NOTIFICATION_CHANNEL
	biz?: string
	provider: string
	recipient: string
	template?: string
	idempotencyKey?: string
	status: ENUM_NOTIFICATION_STATUS
	messageId?: string
	errorMessage?: string
	durationMs: number
}

@Injectable()
export class NotificationLogService {
	constructor(private readonly repository: NotificationLogRepository) {}

	async record(input: IRecordNotificationInput) {
		const entity = new NotificationLogEntity()
		entity.channel = input.channel
		entity.biz = input.biz
		entity.provider = input.provider
		entity.recipientMasked =
			input.channel === ENUM_NOTIFICATION_CHANNEL.EMAIL
				? maskEmail(input.recipient)
				: maskPhone(input.recipient)
		entity.template = input.template
		entity.idempotencyKey = input.idempotencyKey
		entity.status = input.status
		entity.messageId = input.messageId
		entity.errorMessage = input.errorMessage
		entity.durationMs = input.durationMs
		return this.repository.create(entity)
	}

	async list(
		channel: ENUM_NOTIFICATION_CHANNEL,
		query: { page?: number; perPage?: number; status?: string }
	) {
		const page = Math.max(1, Number(query.page) || 1)
		const perPage = Math.min(100, Math.max(1, Number(query.perPage) || 20))
		const find: Record<string, any> = { channel }
		if (query.status) {
			find.status = query.status
		}
		const [items, total] = await Promise.all([
			this.repository.findAll(find, {
				paging: { limit: perPage, offset: (page - 1) * perPage },
				order: { createdAt: "desc" }
			}),
			this.repository.getTotal(find)
		])
		return {
			data: items.map(item => ({
				id: item._id,
				channel: item.channel,
				biz: item.biz,
				provider: item.provider,
				recipientMasked: item.recipientMasked,
				template: item.template,
				status: item.status,
				messageId: item.messageId,
				errorMessage: item.errorMessage,
				durationMs: item.durationMs,
				createdAt: item.createdAt
			})),
			_pagination: {
				total,
				totalPage: Math.ceil(total / perPage)
			}
		}
	}

	async getById(channel: ENUM_NOTIFICATION_CHANNEL, logId: string) {
		const item = await this.repository.findOne({ _id: logId, channel })
		if (!item) {
			throw new NotFoundException(`Notification log not found: ${logId}`)
		}
		return {
			id: item._id,
			channel: item.channel,
			biz: item.biz,
			provider: item.provider,
			recipientMasked: item.recipientMasked,
			template: item.template,
			status: item.status,
			messageId: item.messageId,
			errorMessage: item.errorMessage,
			durationMs: item.durationMs,
			createdAt: item.createdAt
		}
	}
}
