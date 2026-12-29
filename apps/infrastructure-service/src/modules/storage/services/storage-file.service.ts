import { StorageService } from "@boilerplate/storage"
import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { randomUUID } from "crypto"
import {
	MAX_MULTIPART_PARTS,
	MIN_MULTIPART_PART_SIZE,
	MULTIPART_RECOMMEND_THRESHOLD,
	STORAGE_POLICIES
} from "../constants/storage.policy.constant"
import {
	StorageCheckRequestDto,
	StorageMultipartAbortRequestDto,
	StorageMultipartCompleteRequestDto,
	StorageMultipartInitRequestDto,
	StorageMultipartPresignPartsRequestDto,
	StoragePresignRequestDto
} from "../dtos/request/storage.request.dto"
import {
	ENUM_STORAGE_ACCESS,
	ENUM_STORAGE_BIZ,
	ENUM_STORAGE_FILE_STATUS,
	ENUM_STORAGE_UPLOAD_MODE
} from "../enums/storage.enum"
import { StorageFileEntity } from "../repository/entities/storage-file.entity"
import { StorageFileRepository } from "../repository/repositories/storage-file.repository"

@Injectable()
export class StorageFileService {
	private readonly cdnBaseUrl: string
	private readonly bucket: string
	private readonly presignExpiresInSeconds: number
	private readonly readUrlExpiresInSeconds: number
	private readonly defaultPartSizeBytes: number
	private readonly pendingTtlHours: number

	constructor(
		private readonly storageFileRepository: StorageFileRepository,
		private readonly storageService: StorageService,
		private readonly configService: ConfigService
	) {
		this.cdnBaseUrl =
			this.configService.get<string>("infrastructureStorage.cdnBaseUrl") || ""
		this.bucket = this.configService.get<string>("storage.s3.bucket") || ""
		this.presignExpiresInSeconds =
			this.configService.get<number>(
				"infrastructureStorage.presignExpiresInSeconds"
			) || 600
		this.readUrlExpiresInSeconds =
			this.configService.get<number>(
				"infrastructureStorage.readUrlExpiresInSeconds"
			) || 3600
		this.defaultPartSizeBytes =
			this.configService.get<number>(
				"infrastructureStorage.defaultPartSizeBytes"
			) || MIN_MULTIPART_PART_SIZE
		this.pendingTtlHours =
			this.configService.get<number>("infrastructureStorage.pendingTtlHours") ||
			24
	}

	private validatePolicy(biz: ENUM_STORAGE_BIZ, size: number, mime: string) {
		const policy = STORAGE_POLICIES[biz]
		if (!policy) {
			throw new BadRequestException(`Unsupported storage biz: ${biz}`)
		}
		if (size > policy.maxSizeBytes) {
			throw new BadRequestException(
				`File size ${size} exceeds limit ${policy.maxSizeBytes} for biz ${biz}`
			)
		}
		if (!policy.allowedMimes.includes(mime.toLowerCase())) {
			throw new BadRequestException(
				`MIME type ${mime} is not allowed for biz ${biz}`
			)
		}
		return policy
	}

	private extractExtension(filename: string): string {
		const idx = filename.lastIndexOf(".")
		if (idx <= 0 || idx === filename.length - 1) return ""
		return filename
			.slice(idx + 1)
			.toLowerCase()
			.replace(/[^a-z0-9]/g, "")
			.slice(0, 16)
	}

	private buildObjectKey(
		prefix: string,
		ownerId: string,
		extension: string
	): string {
		const now = new Date()
		const ym = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}`
		const ext = extension ? `.${extension}` : ""
		return `${prefix}/${ownerId}/${ym}/${randomUUID()}${ext}`
	}

	private computePartSize(size: number, requested?: number): number {
		let partSize = Math.max(
			requested ?? this.defaultPartSizeBytes,
			MIN_MULTIPART_PART_SIZE
		)
		while (Math.ceil(size / partSize) > MAX_MULTIPART_PARTS) {
			partSize *= 2
		}
		return partSize
	}

	private buildExpiresAt(): Date {
		return new Date(Date.now() + this.pendingTtlHours * 3600 * 1000)
	}

	async resolveAccessUrl(file: StorageFileEntity): Promise<string> {
		if (file.access === ENUM_STORAGE_ACCESS.PUBLIC && this.cdnBaseUrl) {
			return `${this.cdnBaseUrl}/${file.key}`
		}
		return this.storageService.getSignedUrl(
			file.key,
			this.readUrlExpiresInSeconds
		)
	}

	private async findReadyBySha256(sha256?: string) {
		if (!sha256) return null
		return this.storageFileRepository.findOne({
			sha256,
			status: ENUM_STORAGE_FILE_STATUS.READY
		})
	}

	async check(_ownerId: string, dto: StorageCheckRequestDto) {
		this.validatePolicy(dto.biz, dto.size, dto.mime)
		const existing = await this.findReadyBySha256(dto.sha256)
		if (existing) {
			const url = await this.resolveAccessUrl(existing)
			return {
				exists: true,
				file: {
					id: existing._id,
					key: existing.key,
					url,
					size: existing.size,
					mime: existing.mime,
					status: existing.status,
					access: existing.access
				}
			}
		}
		const recommendedMode =
			dto.size >= MULTIPART_RECOMMEND_THRESHOLD
				? ENUM_STORAGE_UPLOAD_MODE.MULTIPART
				: ENUM_STORAGE_UPLOAD_MODE.PRESIGN
		return {
			exists: false,
			recommendedMode,
			partSize: this.computePartSize(dto.size)
		}
	}

	async presign(ownerId: string, dto: StoragePresignRequestDto) {
		const policy = this.validatePolicy(dto.biz, dto.size, dto.mime)
		const existing = await this.findReadyBySha256(dto.sha256)
		if (existing) {
			const url = await this.resolveAccessUrl(existing)
			return {
				instant: true,
				file: {
					id: existing._id,
					key: existing.key,
					url,
					size: existing.size,
					mime: existing.mime,
					status: existing.status,
					access: existing.access
				}
			}
		}

		const extension = this.extractExtension(dto.filename)
		const key = this.buildObjectKey(policy.prefix, ownerId, extension)
		const presign = await this.storageService.presignPutItem({
			key,
			size: dto.size,
			contentType: dto.mime,
			expiresInSeconds: this.presignExpiresInSeconds
		})

		const entity = new StorageFileEntity()
		entity.biz = dto.biz
		entity.ownerId = ownerId
		entity.driver = this.storageService.getDriver()
		entity.bucket = this.bucket
		entity.key = presign.key
		entity.access = policy.access
		entity.originalName = dto.filename
		entity.mime = dto.mime
		entity.extension = extension
		entity.size = dto.size
		entity.sha256 = dto.sha256
		entity.status = ENUM_STORAGE_FILE_STATUS.PENDING
		entity.uploadMode = ENUM_STORAGE_UPLOAD_MODE.PRESIGN
		entity.expiresAt = this.buildExpiresAt()

		const doc = await this.storageFileRepository.create(entity)
		return {
			instant: false,
			fileId: doc._id,
			uploadUrl: presign.presignUrl,
			method: "PUT",
			headers: {
				"Content-Type": dto.mime
			},
			key: doc.key,
			expiredIn: presign.expiredIn
		}
	}

	async getOwnedFile(ownerId: string, fileId: string) {
		const doc = await this.storageFileRepository.findOneById(fileId)
		if (!doc) {
			throw new NotFoundException(`Storage file not found: ${fileId}`)
		}
		if (doc.ownerId !== ownerId) {
			throw new ForbiddenException("Forbidden: file belongs to another user")
		}
		return doc
	}

	async completePresign(ownerId: string, fileId: string) {
		const doc = await this.getOwnedFile(ownerId, fileId)
		if (doc.status === ENUM_STORAGE_FILE_STATUS.READY) {
			return {
				id: doc._id,
				key: doc.key,
				url: await this.resolveAccessUrl(doc),
				size: doc.size,
				mime: doc.mime,
				etag: doc.etag,
				status: doc.status
			}
		}

		const head = await this.storageService.headObject(doc.key)
		if (!head) {
			throw new BadRequestException(
				"Uploaded object not found in storage; complete aborted"
			)
		}

		doc.size = head.size || doc.size
		doc.etag = head.etag
		doc.status = ENUM_STORAGE_FILE_STATUS.READY
		await this.storageFileRepository.save(doc)

		return {
			id: doc._id,
			key: doc.key,
			url: await this.resolveAccessUrl(doc),
			size: doc.size,
			mime: doc.mime,
			etag: doc.etag,
			status: doc.status
		}
	}

	async initMultipart(ownerId: string, dto: StorageMultipartInitRequestDto) {
		const policy = this.validatePolicy(dto.biz, dto.size, dto.mime)
		const existing = await this.findReadyBySha256(dto.sha256)
		if (existing) {
			return {
				instant: true,
				file: {
					id: existing._id,
					key: existing.key,
					url: await this.resolveAccessUrl(existing),
					size: existing.size,
					mime: existing.mime,
					status: existing.status,
					access: existing.access
				}
			}
		}

		const extension = this.extractExtension(dto.filename)
		const key = this.buildObjectKey(policy.prefix, ownerId, extension)
		const partSize = this.computePartSize(dto.size, dto.partSize)
		const totalParts = Math.ceil(dto.size / partSize)
		const init = await this.storageService.createMultipartUpload({
			key,
			contentType: dto.mime
		})

		const entity = new StorageFileEntity()
		entity.biz = dto.biz
		entity.ownerId = ownerId
		entity.driver = this.storageService.getDriver()
		entity.bucket = this.bucket
		entity.key = init.key
		entity.access = policy.access
		entity.originalName = dto.filename
		entity.mime = dto.mime
		entity.extension = extension
		entity.size = dto.size
		entity.sha256 = dto.sha256
		entity.status = ENUM_STORAGE_FILE_STATUS.UPLOADING
		entity.uploadMode = ENUM_STORAGE_UPLOAD_MODE.MULTIPART
		entity.uploadId = init.uploadId
		entity.partSize = partSize
		entity.totalParts = totalParts
		entity.expiresAt = this.buildExpiresAt()

		const doc = await this.storageFileRepository.create(entity)
		return {
			instant: false,
			fileId: doc._id,
			uploadId: init.uploadId,
			key: doc.key,
			partSize,
			totalParts
		}
	}

	async presignParts(
		ownerId: string,
		dto: StorageMultipartPresignPartsRequestDto
	) {
		const doc = await this.getOwnedFile(ownerId, dto.fileId)
		if (!doc.uploadId) {
			throw new BadRequestException("File is not a multipart upload")
		}
		const parts = await Promise.all(
			dto.partNumbers.map(partNumber =>
				this.storageService.presignUploadPart({
					key: doc.key,
					uploadId: doc.uploadId!,
					partNumber,
					expiresInSeconds: this.presignExpiresInSeconds
				})
			)
		)
		return { fileId: doc._id, parts }
	}

	async listParts(ownerId: string, fileId: string) {
		const doc = await this.getOwnedFile(ownerId, fileId)
		if (!doc.uploadId) {
			throw new BadRequestException("File is not a multipart upload")
		}
		const parts = await this.storageService.listParts({
			key: doc.key,
			uploadId: doc.uploadId
		})
		return { fileId: doc._id, parts }
	}

	async completeMultipart(
		ownerId: string,
		dto: StorageMultipartCompleteRequestDto
	) {
		const doc = await this.getOwnedFile(ownerId, dto.fileId)
		if (!doc.uploadId) {
			throw new BadRequestException("File is not a multipart upload")
		}
		const result = await this.storageService.completeMultipartUpload({
			key: doc.key,
			uploadId: doc.uploadId,
			parts: dto.parts
		})
		doc.etag = result.etag
		doc.status = ENUM_STORAGE_FILE_STATUS.READY
		await this.storageFileRepository.save(doc)

		return {
			id: doc._id,
			key: doc.key,
			url: await this.resolveAccessUrl(doc),
			size: doc.size,
			mime: doc.mime,
			etag: doc.etag,
			status: doc.status
		}
	}

	async abortMultipart(ownerId: string, dto: StorageMultipartAbortRequestDto) {
		const doc = await this.getOwnedFile(ownerId, dto.fileId)
		if (doc.uploadId) {
			await this.storageService.abortMultipartUpload({
				key: doc.key,
				uploadId: doc.uploadId
			})
		}
		doc.status = ENUM_STORAGE_FILE_STATUS.ABORTED
		await this.storageFileRepository.save(doc)
		return { id: doc._id, status: doc.status }
	}

	async getFile(ownerId: string, fileId: string) {
		const doc = await this.storageFileRepository.findOneById(fileId)
		if (!doc) {
			throw new NotFoundException(`Storage file not found: ${fileId}`)
		}
		if (doc.access !== ENUM_STORAGE_ACCESS.PUBLIC && doc.ownerId !== ownerId) {
			throw new ForbiddenException("Forbidden: private file")
		}
		return {
			id: doc._id,
			biz: doc.biz,
			key: doc.key,
			access: doc.access,
			originalName: doc.originalName,
			mime: doc.mime,
			size: doc.size,
			status: doc.status,
			etag: doc.etag
		}
	}

	async getFileUrl(ownerId: string, fileId: string) {
		const doc = await this.storageFileRepository.findOneById(fileId)
		if (!doc) {
			throw new NotFoundException(`Storage file not found: ${fileId}`)
		}
		if (doc.access !== ENUM_STORAGE_ACCESS.PUBLIC && doc.ownerId !== ownerId) {
			throw new ForbiddenException("Forbidden: private file")
		}
		return {
			id: doc._id,
			key: doc.key,
			url: await this.resolveAccessUrl(doc),
			access: doc.access
		}
	}

	async batchGetUrls(ownerId: string, fileIds: string[]) {
		const docs = await this.storageFileRepository.findAll({
			_id: { $in: fileIds }
		})
		const results = await Promise.all(
			docs
				.filter(
					doc =>
						doc.access === ENUM_STORAGE_ACCESS.PUBLIC || doc.ownerId === ownerId
				)
				.map(async doc => ({
					id: doc._id,
					key: doc.key,
					url: await this.resolveAccessUrl(doc),
					access: doc.access
				}))
		)
		return { items: results }
	}

	async softDelete(ownerId: string, fileId: string) {
		const doc = await this.getOwnedFile(ownerId, fileId)
		await this.storageFileRepository.softDelete(doc)
		return { id: doc._id, deleted: true }
	}
}
