import { z } from "zod"

export const SmsSendSchema = z.object({
	phone: z.string().trim().min(5).max(32),
	content: z.string().min(1).max(500).optional(),
	templateId: z.string().min(1).max(64).optional(),
	params: z.record(z.string(), z.any()).optional(),
	signName: z.string().max(64).optional(),
	biz: z.string().max(64).optional(),
	idempotencyKey: z.string().max(128).optional()
})
export type SmsSendRequestDto = z.infer<typeof SmsSendSchema>

export const SmsSendCodeSchema = z.object({
	phone: z.string().trim().min(5).max(32),
	scene: z.string().min(1).max(64),
	code: z.string().min(4).max(12),
	expireSeconds: z.number().int().positive().max(3600).optional(),
	clientIp: z.string().max(64).optional()
})
export type SmsSendCodeRequestDto = z.infer<typeof SmsSendCodeSchema>

export const SmsSendBatchSchema = z.object({
	items: z.array(SmsSendSchema).min(1).max(100)
})
export type SmsSendBatchRequestDto = z.infer<typeof SmsSendBatchSchema>
