import { Inject, Injectable } from "@nestjs/common"
import {
	IStoragePresignPutInput,
	IStoragePresignPutResult,
	IStorageProvider,
	IStorageUploadInput,
	IStorageUploadResult,
	STORAGE_PROVIDER
} from "src/modules/storage/interfaces/storage.provider.interface"

@Injectable()
export class StorageService {
	constructor(
		@Inject(STORAGE_PROVIDER)
		private readonly provider: IStorageProvider
	) {}

	getDriver(): "local" | "s3" {
		return this.provider.driver
	}

	upload(input: IStorageUploadInput): Promise<IStorageUploadResult> {
		return this.provider.upload(input)
	}

	delete(key: string): Promise<void> {
		return this.provider.delete(key)
	}

	exists(key: string): Promise<boolean> {
		return this.provider.exists(key)
	}

	getSignedUrl(key: string, expiresInSeconds?: number): Promise<string> {
		return this.provider.getSignedUrl(key, expiresInSeconds)
	}

	presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		return this.provider.presignPutItem(input)
	}
}
