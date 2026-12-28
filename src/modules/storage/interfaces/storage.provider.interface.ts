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

export interface IStorageProvider {
	readonly driver: "local" | "s3"
	upload(input: IStorageUploadInput): Promise<IStorageUploadResult>
	delete(key: string): Promise<void>
	exists(key: string): Promise<boolean>
	getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>
}

export const STORAGE_PROVIDER = Symbol("STORAGE_PROVIDER")
