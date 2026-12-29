import { ApiProperty, PickType } from "@nestjs/swagger"
import { ENUM_FILE_MIME_IMAGE } from "@boilerplate/core"
import { z } from "zod"
import { StoragePresignRequestDto } from "src/modules/user/dtos/storage/storage-presign.request.dto"

export const UserUploadPhotoRequestSchema = z.object({
	size: z.coerce.number().int().min(1),
	mime: z.enum(ENUM_FILE_MIME_IMAGE)
})

export class UserUploadPhotoRequestDto extends PickType(
	StoragePresignRequestDto,
	["size"]
) {
	static readonly schema = UserUploadPhotoRequestSchema

	@ApiProperty({
		type: "string",
		enum: ENUM_FILE_MIME_IMAGE,
		default: ENUM_FILE_MIME_IMAGE.JPG
	})
	mime: ENUM_FILE_MIME_IMAGE
}

export class UserUploadPhotoProfileRequestDto extends PickType(
	StoragePresignRequestDto,
	["size"]
) {
	static readonly schema = UserUploadPhotoRequestSchema

	@ApiProperty({
		type: "string",
		enum: ENUM_FILE_MIME_IMAGE,
		default: ENUM_FILE_MIME_IMAGE.JPG
	})
	mime: ENUM_FILE_MIME_IMAGE
}
