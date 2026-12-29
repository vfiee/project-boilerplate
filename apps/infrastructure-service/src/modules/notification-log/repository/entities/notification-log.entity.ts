import {
	DatabaseEntity,
	DatabaseEntityBase,
	DatabaseProp,
	DatabaseSchema,
	IDatabaseDocument
} from "@boilerplate/database"

export const NotificationLogTableName = "NotificationLogs"

export enum ENUM_NOTIFICATION_CHANNEL {
	EMAIL = "email",
	SMS = "sms"
}

export enum ENUM_NOTIFICATION_STATUS {
	SENT = "SENT",
	FAILED = "FAILED",
	RATE_LIMITED = "RATE_LIMITED"
}

@DatabaseEntity({ collection: NotificationLogTableName })
export class NotificationLogEntity extends DatabaseEntityBase {
	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_NOTIFICATION_CHANNEL,
		index: true
	})
	channel: ENUM_NOTIFICATION_CHANNEL

	@DatabaseProp({ type: String, required: false, index: true })
	biz?: string

	@DatabaseProp({ type: String, required: true })
	provider: string

	@DatabaseProp({ type: String, required: true, index: true })
	recipientMasked: string

	@DatabaseProp({ type: String, required: false })
	template?: string

	@DatabaseProp({ type: String, required: false, sparse: true, index: true })
	idempotencyKey?: string

	@DatabaseProp({
		type: String,
		required: true,
		enum: ENUM_NOTIFICATION_STATUS,
		index: true
	})
	status: ENUM_NOTIFICATION_STATUS

	@DatabaseProp({ type: String, required: false })
	messageId?: string

	@DatabaseProp({ type: String, required: false })
	errorMessage?: string

	@DatabaseProp({ type: Number, required: true, default: 0 })
	durationMs: number
}

export const NotificationLogSchema = DatabaseSchema(NotificationLogEntity)
export type NotificationLogDoc = IDatabaseDocument<NotificationLogEntity>
