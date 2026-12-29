import { z } from "zod"

export const EmailSendSchema = z.object({
	to: z.union([z.string().email(), z.array(z.string().email()).min(1)]),
	cc: z.array(z.string().email()).optional(),
	subject: z.string().min(1).max(200),
	html: z.string().optional(),
	text: z.string().optional(),
	biz: z.string().max(64).optional(),
	idempotencyKey: z.string().max(128).optional()
})
export type EmailSendRequestDto = z.infer<typeof EmailSendSchema>

export const EmailSendBatchSchema = z.object({
	items: z.array(EmailSendSchema).min(1).max(100)
})
export type EmailSendBatchRequestDto = z.infer<typeof EmailSendBatchSchema>

export const EmailSendTemplateSchema = z.object({
	to: z.union([z.string().email(), z.array(z.string().email()).min(1)]),
	template: z.string().min(1).max(64),
	subject: z.string().min(1).max(200).optional(),
	variables: z.record(z.string(), z.any()).optional(),
	biz: z.string().max(64).optional(),
	idempotencyKey: z.string().max(128).optional()
})
export type EmailSendTemplateRequestDto = z.infer<
	typeof EmailSendTemplateSchema
>
