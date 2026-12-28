export interface IMailMessage {
	to: string | string[]
	subject: string
	text?: string
	html?: string
	template?: string
	context?: Record<string, unknown>
}

export interface IMailResult {
	accepted: boolean
	provider: "smtp" | "log" | "ses"
	messageId?: string
}

export interface IMailProvider {
	readonly provider: "smtp" | "log" | "ses"
	send(message: IMailMessage): Promise<IMailResult>
}

export const MAIL_PROVIDER = Symbol("MAIL_PROVIDER")
