export interface IMessagingPayload {
	to: string
	content: string
	templateId?: string
	params?: Record<string, string>
}

export interface IMessagingResult {
	accepted: boolean
	provider: "log" | "pinpoint" | "aliyun"
	messageId?: string
}

export interface IMessagingProvider {
	readonly provider: "log" | "pinpoint" | "aliyun"
	send(payload: IMessagingPayload): Promise<IMessagingResult>
	sendBatch(payloads: IMessagingPayload[]): Promise<IMessagingResult[]>
}

export const MESSAGING_PROVIDER = Symbol("MESSAGING_PROVIDER")
