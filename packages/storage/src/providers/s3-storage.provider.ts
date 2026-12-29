import {
	AbortMultipartUploadCommand,
	CompleteMultipartUploadCommand,
	CreateMultipartUploadCommand,
	DeleteObjectCommand,
	GetObjectCommand,
	HeadObjectCommand,
	ListPartsCommand,
	PutObjectCommand,
	S3Client,
	UploadPartCommand
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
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
	IStorageUploadResult
} from "../interfaces/storage.provider.interface"

@Injectable()
export class S3StorageProvider implements IStorageProvider {
	readonly driver = "s3" as const
	private readonly bucket: string
	private readonly endpoint?: string
	private readonly client: S3Client

	constructor(private readonly configService: ConfigService) {
		const region =
			this.configService.get<string>("storage.s3.region") || "us-east-1"
		const endpoint =
			this.configService.get<string>("storage.s3.endpoint") || undefined
		const accessKeyId =
			this.configService.get<string>("storage.s3.accessKeyId") || ""
		const secretAccessKey =
			this.configService.get<string>("storage.s3.secretAccessKey") || ""

		this.bucket = this.configService.get<string>("storage.s3.bucket") || ""
		this.endpoint = endpoint
		this.client = new S3Client({
			region,
			endpoint,
			forcePathStyle: Boolean(endpoint),
			credentials: { accessKeyId, secretAccessKey }
		})
	}

	async upload(input: IStorageUploadInput): Promise<IStorageUploadResult> {
		const key = input.key.replace(/^\/+/, "")
		const body = Buffer.isBuffer(input.body)
			? input.body
			: Buffer.from(input.body)

		await this.client.send(
			new PutObjectCommand({
				Bucket: this.bucket,
				Key: key,
				Body: body,
				ContentType: input.contentType
			})
		)

		const url = this.endpoint
			? `${this.endpoint.replace(/\/+$/, "")}/${this.bucket}/${key}`
			: `https://${this.bucket}.s3.amazonaws.com/${key}`

		return {
			key,
			url,
			driver: this.driver,
			size: body.byteLength,
			contentType: input.contentType
		}
	}

	async delete(key: string): Promise<void> {
		await this.client.send(
			new DeleteObjectCommand({
				Bucket: this.bucket,
				Key: key.replace(/^\/+/, "")
			})
		)
	}

	async exists(key: string): Promise<boolean> {
		return (await this.headObject(key)) !== null
	}

	async headObject(key: string): Promise<IStorageHeadResult | null> {
		try {
			const res = await this.client.send(
				new HeadObjectCommand({
					Bucket: this.bucket,
					Key: key.replace(/^\/+/, "")
				})
			)
			return {
				size: res.ContentLength ?? 0,
				etag: res.ETag?.replace(/^"|"$/g, ""),
				contentType: res.ContentType
			}
		} catch {
			return null
		}
	}

	async getSignedUrl(key: string, expiresInSeconds = 900): Promise<string> {
		const command = new GetObjectCommand({
			Bucket: this.bucket,
			Key: key.replace(/^\/+/, "")
		})
		return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds })
	}

	async presignPutItem(
		input: IStoragePresignPutInput
	): Promise<IStoragePresignPutResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const expiresIn = input.expiresInSeconds ?? 900
		const command = new PutObjectCommand({
			Bucket: this.bucket,
			Key: normalizedKey,
			ContentType: input.contentType,
			ContentLength: input.size
		})
		const presignUrl = await getSignedUrl(this.client, command, {
			expiresIn
		})
		const extension = normalizedKey.includes(".")
			? normalizedKey.split(".").pop() || ""
			: ""

		return {
			presignUrl,
			key: normalizedKey,
			expiredIn: expiresIn,
			mime: input.contentType,
			extension
		}
	}

	async createMultipartUpload(
		input: IStorageMultipartInitInput
	): Promise<IStorageMultipartInitResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const res = await this.client.send(
			new CreateMultipartUploadCommand({
				Bucket: this.bucket,
				Key: normalizedKey,
				ContentType: input.contentType
			})
		)
		return {
			uploadId: res.UploadId || "",
			key: normalizedKey
		}
	}

	async presignUploadPart(
		input: IStoragePresignPartInput
	): Promise<IStoragePresignPartResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const expiresIn = input.expiresInSeconds ?? 900
		const command = new UploadPartCommand({
			Bucket: this.bucket,
			Key: normalizedKey,
			UploadId: input.uploadId,
			PartNumber: input.partNumber
		})
		const uploadUrl = await getSignedUrl(this.client, command, {
			expiresIn
		})
		return {
			partNumber: input.partNumber,
			uploadUrl,
			expiredIn: expiresIn
		}
	}

	async listParts(input: IStorageListPartsInput): Promise<IStoragePartInfo[]> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const res = await this.client.send(
			new ListPartsCommand({
				Bucket: this.bucket,
				Key: normalizedKey,
				UploadId: input.uploadId
			})
		)
		return (res.Parts ?? []).map(part => ({
			partNumber: part.PartNumber ?? 0,
			etag: (part.ETag ?? "").replace(/^"|"$/g, ""),
			size: part.Size ?? 0
		}))
	}

	async completeMultipartUpload(
		input: IStorageCompleteMultipartInput
	): Promise<IStorageCompleteMultipartResult> {
		const normalizedKey = input.key.replace(/^\/+/, "")
		const sortedParts = [...input.parts]
			.sort((a, b) => a.partNumber - b.partNumber)
			.map(part => ({
				PartNumber: part.partNumber,
				ETag: part.etag
			}))
		const res = await this.client.send(
			new CompleteMultipartUploadCommand({
				Bucket: this.bucket,
				Key: normalizedKey,
				UploadId: input.uploadId,
				MultipartUpload: { Parts: sortedParts }
			})
		)
		return {
			key: normalizedKey,
			etag: res.ETag?.replace(/^"|"$/g, "")
		}
	}

	async abortMultipartUpload(
		input: IStorageAbortMultipartInput
	): Promise<void> {
		await this.client.send(
			new AbortMultipartUploadCommand({
				Bucket: this.bucket,
				Key: input.key.replace(/^\/+/, ""),
				UploadId: input.uploadId
			})
		)
	}
}
