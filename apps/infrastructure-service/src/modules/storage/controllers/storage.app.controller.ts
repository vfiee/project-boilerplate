import { ZodValidationPipe, zodToOpenApiSchema } from "@boilerplate/core"
import {
	Body,
	Controller,
	Delete,
	Get,
	HttpCode,
	HttpStatus,
	Param,
	Post,
	Req
} from "@nestjs/common"
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from "@nestjs/swagger"
import {
	StorageBatchUrlRequestDto,
	StorageBatchUrlSchema,
	StorageCheckRequestDto,
	StorageCheckSchema,
	StorageMultipartAbortRequestDto,
	StorageMultipartAbortSchema,
	StorageMultipartCompleteRequestDto,
	StorageMultipartCompleteSchema,
	StorageMultipartInitRequestDto,
	StorageMultipartInitSchema,
	StorageMultipartPresignPartsRequestDto,
	StorageMultipartPresignPartsSchema,
	StoragePresignCompleteRequestDto,
	StoragePresignCompleteSchema,
	StoragePresignRequestDto,
	StoragePresignSchema
} from "../dtos/request/storage.request.dto"
import { StorageFileService } from "../services/storage-file.service"

@ApiTags("storage")
@ApiBearerAuth()
@Controller({ path: "/storage" })
export class StorageAppController {
	constructor(private readonly storageFileService: StorageFileService) {}

	@ApiOperation({ summary: "上传前检查 / SHA-256 秒传检测" })
	@ApiBody({ schema: zodToOpenApiSchema(StorageCheckSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/check")
	async check(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageCheckSchema))
		body: StorageCheckRequestDto
	) {
		return { data: await this.storageFileService.check(req.user.userId, body) }
	}

	@ApiOperation({ summary: "签发单文件预签名 PUT 直传地址" })
	@ApiBody({ schema: zodToOpenApiSchema(StoragePresignSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/presign")
	async presign(
		@Req() req: any,
		@Body(new ZodValidationPipe(StoragePresignSchema))
		body: StoragePresignRequestDto
	) {
		return {
			data: await this.storageFileService.presign(req.user.userId, body)
		}
	}

	@ApiOperation({ summary: "确认单文件预签名直传完成（headObject 校验）" })
	@ApiBody({
		schema: zodToOpenApiSchema(StoragePresignCompleteSchema) as any
	})
	@HttpCode(HttpStatus.OK)
	@Post("/presign/complete")
	async completePresign(
		@Req() req: any,
		@Body(new ZodValidationPipe(StoragePresignCompleteSchema))
		body: StoragePresignCompleteRequestDto
	) {
		return {
			data: await this.storageFileService.completePresign(
				req.user.userId,
				body.fileId
			)
		}
	}

	@ApiOperation({ summary: "初始化大文件分片上传" })
	@ApiBody({ schema: zodToOpenApiSchema(StorageMultipartInitSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/multipart/init")
	async initMultipart(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageMultipartInitSchema))
		body: StorageMultipartInitRequestDto
	) {
		return {
			data: await this.storageFileService.initMultipart(req.user.userId, body)
		}
	}

	@ApiOperation({ summary: "批量签发分片上传 URL" })
	@ApiBody({
		schema: zodToOpenApiSchema(StorageMultipartPresignPartsSchema) as any
	})
	@HttpCode(HttpStatus.OK)
	@Post("/multipart/parts/presign")
	async presignParts(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageMultipartPresignPartsSchema))
		body: StorageMultipartPresignPartsRequestDto
	) {
		return {
			data: await this.storageFileService.presignParts(req.user.userId, body)
		}
	}

	@ApiOperation({ summary: "查询已上传分片（断点续传）" })
	@Get("/multipart/:fileId/parts")
	async listParts(@Req() req: any, @Param("fileId") fileId: string) {
		return {
			data: await this.storageFileService.listParts(req.user.userId, fileId)
		}
	}

	@ApiOperation({ summary: "完成大文件分片合并" })
	@ApiBody({
		schema: zodToOpenApiSchema(StorageMultipartCompleteSchema) as any
	})
	@HttpCode(HttpStatus.OK)
	@Post("/multipart/complete")
	async completeMultipart(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageMultipartCompleteSchema))
		body: StorageMultipartCompleteRequestDto
	) {
		return {
			data: await this.storageFileService.completeMultipart(
				req.user.userId,
				body
			)
		}
	}

	@ApiOperation({ summary: "取消大文件分片上传" })
	@ApiBody({ schema: zodToOpenApiSchema(StorageMultipartAbortSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/multipart/abort")
	async abortMultipart(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageMultipartAbortSchema))
		body: StorageMultipartAbortRequestDto
	) {
		return {
			data: await this.storageFileService.abortMultipart(req.user.userId, body)
		}
	}

	@ApiOperation({ summary: "批量换取文件访问 URL" })
	@ApiBody({ schema: zodToOpenApiSchema(StorageBatchUrlSchema) as any })
	@HttpCode(HttpStatus.OK)
	@Post("/files/batch-url")
	async batchUrls(
		@Req() req: any,
		@Body(new ZodValidationPipe(StorageBatchUrlSchema))
		body: StorageBatchUrlRequestDto
	) {
		return {
			data: await this.storageFileService.batchGetUrls(
				req.user.userId,
				body.fileIds
			)
		}
	}

	@ApiOperation({ summary: "获取文件访问 URL（公开永久 / 私有签名）" })
	@Get("/files/:fileId/url")
	async getFileUrl(@Req() req: any, @Param("fileId") fileId: string) {
		return {
			data: await this.storageFileService.getFileUrl(req.user.userId, fileId)
		}
	}

	@ApiOperation({ summary: "查询文件元信息" })
	@Get("/files/:fileId")
	async getFile(@Req() req: any, @Param("fileId") fileId: string) {
		return {
			data: await this.storageFileService.getFile(req.user.userId, fileId)
		}
	}

	@ApiOperation({ summary: "逻辑删除本人文件" })
	@Delete("/files/:fileId")
	async deleteFile(@Req() req: any, @Param("fileId") fileId: string) {
		return {
			data: await this.storageFileService.softDelete(req.user.userId, fileId)
		}
	}
}
