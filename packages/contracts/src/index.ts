export const SERVICE_NAMES = {
	GATEWAY: "gateway",
	IDENTITY: "identity-service",
	AUDIT: "audit-service",
	INFRA: "infra-service",
	DEMO: "demo-service"
} as const

export type ServiceName = (typeof SERVICE_NAMES)[keyof typeof SERVICE_NAMES]

export const EVENT_TOPICS = {
	USER_CREATED: "user.created",
	USER_UPDATED: "user.updated",
	AUDIT_RECORDED: "audit.recorded",
	MAIL_SEND: "mail.send",
	MESSAGING_SEND: "messaging.send"
} as const

export type EventTopic = (typeof EVENT_TOPICS)[keyof typeof EVENT_TOPICS]

export const CONTEXT_HEADERS = {
	TRACE_ID: "x-trace-id",
	USER_ID: "x-user-id",
	USER_ROLES: "x-user-roles",
	LANG: "x-custom-lang",
	INTERNAL_KEY: "x-internal-key"
} as const

export const SUPPORTED_LANGUAGES = ["zh-cn", "en"] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]
export const DEFAULT_LANGUAGE: SupportedLanguage = "zh-cn"

export enum ROLE_TYPES {
	SUPER_ADMIN = "SUPER_ADMIN",
	ADMIN = "ADMIN",
	USER = "USER"
}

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

export interface IApiResponse<T = unknown> {
	statusCode: number
	message: string
	data?: T
	traceId?: string
}

export enum ENUM_SEND_EMAIL_PROCESS {
	CHANGE_PASSWORD = "CHANGE_PASSWORD",
	TEMPORARY_PASSWORD = "TEMPORARY_PASSWORD",
	WELCOME = "WELCOME",
	CREATE = "CREATE",
	RESET_PASSWORD = "RESET_PASSWORD",
	VERIFICATION = "VERIFICATION",
	EMAIL_VERIFIED = "EMAIL_VERIFIED",
	MOBILE_NUMBER_VERIFIED = "MOBILE_NUMBER_VERIFIED"
}

export interface IStoragePresignPutInput {
	key: string
	size: number
	contentType: string
	expiresInSeconds?: number
}

export interface IStoragePresignPutResult {
	presignUrl: string
	key: string
	expiredIn: number
	mime: string
	extension: string
}
