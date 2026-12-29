export type StorageBiz =
	| "avatar"
	| "cover"
	| "audio"
	| "video"
	| "document"
	| "common"

export interface StoragePresignRequestDto {
	biz: StorageBiz
	filename: string
	size: number
	mime: string
	sha256?: string
}

export interface StorageCheckRequestDto {
	biz: StorageBiz
	filename: string
	size: number
	mime: string
	sha256: string
}

export interface StorageCheckResultDto {
	exists?: boolean
	instant?: boolean
	hit?: boolean
	fileId?: string
	url?: string
	cdnUrl?: string
	completedUrl?: string
	objectKey?: string
	key?: string
}

export interface StoragePresignResultDto {
	fileId: string
	uploadUrl?: string
	presignUrl?: string
	url?: string
	objectKey?: string
	key?: string
	headers?: Record<string, string>
}

export interface StorageCompleteRequestDto {
	fileId: string
}

export interface StorageFileUrlDto {
	fileId?: string
	url?: string
	cdnUrl?: string
	completedUrl?: string
	objectKey?: string
	key?: string
}

export interface StorageFileMetaDto {
	fileId?: string
	id?: string
	biz?: StorageBiz
	filename?: string
	size?: number
	mime?: string
	sha256?: string
	status?: string
	url?: string
	cdnUrl?: string
	completedUrl?: string
	objectKey?: string
	key?: string
	createdAt?: string
	updatedAt?: string
	[key: string]: unknown
}

export interface StorageBatchUrlRequestDto {
	fileIds: string[]
}

export interface StorageMultipartInitRequestDto {
	biz: StorageBiz
	filename: string
	size: number
	mime: string
	sha256?: string
	partSize?: number
}

export interface StorageMultipartInitResultDto {
	fileId: string
	partSize?: number
	uploadId?: string
	objectKey?: string
	key?: string
}

export interface StorageMultipartPartsPresignRequestDto {
	fileId: string
	partNumbers: number[]
}

export interface StorageMultipartPresignedPartDto {
	partNumber: number
	uploadUrl?: string
	presignUrl?: string
	url?: string
	headers?: Record<string, string>
}

export interface StorageMultipartPartETagDto {
	partNumber: number
	etag: string
}

export interface StorageMultipartCompleteRequestDto {
	fileId: string
	parts: StorageMultipartPartETagDto[]
}

export interface StorageMultipartAbortRequestDto {
	fileId: string
}
