import type { ServiceName } from "../constants/services"
import type { EventTopic } from "../constants/topics"

export interface IEventEnvelope<TPayload = unknown> {
	eventId: string
	topic: EventTopic
	source: ServiceName
	traceId: string
	timestamp: string
	payload: TPayload
}

export interface IUserCreatedEvent {
	userId: string
	email: string
	name: string
	roles: string[]
}

export interface IAuditRecordedEvent {
	actorId?: string
	action: string
	resource: string
	detail?: Record<string, unknown>
}

export interface IMailSendEvent {
	to: string | string[]
	subject: string
	template?: string
	context?: Record<string, unknown>
	text?: string
}

export interface IMessagingSendEvent {
	to: string
	content: string
	templateId?: string
	params?: Record<string, string>
}
