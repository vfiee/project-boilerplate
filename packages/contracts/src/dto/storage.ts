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
