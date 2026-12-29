export const EVENT_TOPICS = {
	USER_CREATED: "user.created",
	USER_UPDATED: "user.updated",
	AUDIT_RECORDED: "audit.recorded",
	MAIL_SEND: "mail.send",
	MESSAGING_SEND: "messaging.send"
} as const

export type EventTopic = (typeof EVENT_TOPICS)[keyof typeof EVENT_TOPICS]
