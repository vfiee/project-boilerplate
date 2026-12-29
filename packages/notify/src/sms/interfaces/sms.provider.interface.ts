export interface ISmsPayload {
	to: string
	content: string
	templateId?: string
	params?: Record<string, string>
}

export interface ISmsResult {
	accepted: boolean
	provider: "log" | "pinpoint" | "aliyun"
	messageId?: string
}

export interface ISmsProvider {
	readonly provider: "log" | "pinpoint" | "aliyun"
	send(payload: ISmsPayload): Promise<ISmsResult>
	sendBatch(payloads: ISmsPayload[]): Promise<ISmsResult[]>
}

export const SMS_PROVIDER = Symbol("SMS_PROVIDER")
