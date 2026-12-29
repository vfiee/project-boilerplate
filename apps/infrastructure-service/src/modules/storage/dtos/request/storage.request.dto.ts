import { z } from "zod"
import { ENUM_STORAGE_BIZ } from "../../enums/storage.enum"

export const StorageCheckSchema = z.object({
	biz: z.enum(ENUM_STORAGE_BIZ),
	filename: z.string().trim().min(1).max(255),
	size: z.number().int().positive(),
	mime: z.string().trim().min(1).max(128),
	sha256: z.string().trim().min(16).max(128)
})
export type StorageCheckRequestDto = z.infer<typeof StorageCheckSchema>

export const StoragePresignSchema = z.object({
	biz: z.enum(ENUM_STORAGE_BIZ),
	filename: z.string().trim().min(1).max(255),
	size: z.number().int().positive(),
	mime: z.string().trim().min(1).max(128),
	sha256: z.string().trim().min(16).max(128).optional()
})
export type StoragePresignRequestDto = z.infer<typeof StoragePresignSchema>

export const StoragePresignCompleteSchema = z.object({
	fileId: z.string().trim().min(1)
})
export type StoragePresignCompleteRequestDto = z.infer<
	typeof StoragePresignCompleteSchema
>

export const StorageMultipartInitSchema = z.object({
	biz: z.enum(ENUM_STORAGE_BIZ),
	filename: z.string().trim().min(1).max(255),
	size: z.number().int().positive(),
	mime: z.string().trim().min(1).max(128),
	sha256: z.string().trim().min(16).max(128).optional(),
	partSize: z.number().int().positive().optional()
})
export type StorageMultipartInitRequestDto = z.infer<
	typeof StorageMultipartInitSchema
>

export const StorageMultipartPresignPartsSchema = z.object({
	fileId: z.string().trim().min(1),
	partNumbers: z.array(z.number().int().min(1).max(10_000)).min(1).max(100)
})
export type StorageMultipartPresignPartsRequestDto = z.infer<
	typeof StorageMultipartPresignPartsSchema
>

export const StorageMultipartCompleteSchema = z.object({
	fileId: z.string().trim().min(1),
	parts: z
		.array(
			z.object({
				partNumber: z.number().int().min(1).max(10_000),
				etag: z.string().trim().min(1)
			})
		)
		.min(1)
})
export type StorageMultipartCompleteRequestDto = z.infer<
	typeof StorageMultipartCompleteSchema
>

export const StorageMultipartAbortSchema = z.object({
	fileId: z.string().trim().min(1)
})
export type StorageMultipartAbortRequestDto = z.infer<
	typeof StorageMultipartAbortSchema
>

export const StorageBatchUrlSchema = z.object({
	fileIds: z.array(z.string().trim().min(1)).min(1).max(100)
})
export type StorageBatchUrlRequestDto = z.infer<typeof StorageBatchUrlSchema>
