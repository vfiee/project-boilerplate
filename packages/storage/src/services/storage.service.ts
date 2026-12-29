import { Inject, Injectable } from "@nestjs/common"
import {
	IStorageAbortMultipartInput,
	IStorageCompleteMultipartInput,
	IStorageCompleteMultipartResult,
	IStorageHeadResult,
	IStorageListPartsInput,
	IStorageMultipartInitInput,
	IStorageMultipartInitResult,
	IStoragePartInfo,
	IStoragePresignPartInput,
	IStoragePresignPartResult,
	IStoragePresignPutInput,
	IStoragePresignPutResult,
	IStorageProvider,
	IStorageUploadInput,
	IStorageUploadResult,
	STORAGE_PROVIDER
} from "../interfaces/storage.provider.interface"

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

	headObject(key: string): Promise<IStorageHeadResult | null> {
		return this.provider.headObject(key)
	}

	getSignedUrl(key: string, expiresInSeconds?: number): Promise<string> {
		return this.provider.getSignedUrl(key, expiresInSeconds)
	}

	presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		return this.provider.presignPutItem(input)
	}

	createMultipartUpload(
		input: IStorageMultipartInitInput
	): Promise<IStorageMultipartInitResult> {
		return this.provider.createMultipartUpload(input)
	}

	presignUploadPart(
		input: IStoragePresignPartInput
	): Promise<IStoragePresignPartResult> {
		return this.provider.presignUploadPart(input)
	}

	listParts(input: IStorageListPartsInput): Promise<IStoragePartInfo[]> {
		return this.provider.listParts(input)
	}

	completeMultipartUpload(
		input: IStorageCompleteMultipartInput
	): Promise<IStorageCompleteMultipartResult> {
		return this.provider.completeMultipartUpload(input)
	}

	abortMultipartUpload(input: IStorageAbortMultipartInput): Promise<void> {
		return this.provider.abortMultipartUpload(input)
	}
}
