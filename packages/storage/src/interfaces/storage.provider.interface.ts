export interface IStorageUploadInput {
	key: string
	body: Buffer | Uint8Array | string
	contentType?: string
}

export interface IStorageUploadResult {
	key: string
	url: string
	driver: "local" | "s3"
	size: number
	contentType?: string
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

export interface IStorageHeadResult {
	size: number
	etag?: string
	contentType?: string
}

export interface IStorageMultipartInitInput {
	key: string
	contentType: string
}

export interface IStorageMultipartInitResult {
	uploadId: string
	key: string
}

export interface IStoragePresignPartInput {
	key: string
	uploadId: string
	partNumber: number
	expiresInSeconds?: number
}

export interface IStoragePresignPartResult {
	partNumber: number
	uploadUrl: string
	expiredIn: number
}

export interface IStorageListPartsInput {
	key: string
	uploadId: string
}

export interface IStoragePartInfo {
	partNumber: number
	etag: string
	size: number
}

export interface IStorageCompleteMultipartInput {
	key: string
	uploadId: string
	parts: Array<{ partNumber: number; etag: string }>
}

export interface IStorageCompleteMultipartResult {
	key: string
	etag?: string
}

export interface IStorageAbortMultipartInput {
	key: string
	uploadId: string
}

export interface IStorageProvider {
	readonly driver: "local" | "s3"
	upload(input: IStorageUploadInput): Promise<IStorageUploadResult>
	delete(key: string): Promise<void>
	exists(key: string): Promise<boolean>
	headObject(key: string): Promise<IStorageHeadResult | null>
	getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>
	presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult>
	createMultipartUpload(
		input: IStorageMultipartInitInput
	): Promise<IStorageMultipartInitResult>
	presignUploadPart(
		input: IStoragePresignPartInput
	): Promise<IStoragePresignPartResult>
	listParts(input: IStorageListPartsInput): Promise<IStoragePartInfo[]>
	completeMultipartUpload(
		input: IStorageCompleteMultipartInput
	): Promise<IStorageCompleteMultipartResult>
	abortMultipartUpload(input: IStorageAbortMultipartInput): Promise<void>
}

export const STORAGE_PROVIDER = Symbol("STORAGE_PROVIDER")
