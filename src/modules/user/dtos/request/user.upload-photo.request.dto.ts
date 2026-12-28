import { ApiProperty, PickType } from "@nestjs/swagger"
import { IsEnum, IsNotEmpty, IsString } from "class-validator"
import { ENUM_FILE_MIME_IMAGE } from "src/common/file/enums/file.enum"
import { StoragePresignRequestDto } from "src/modules/storage/dtos/request/storage-presign.request.dto"

export class UserUploadPhotoRequestDto extends PickType(
	StoragePresignRequestDto,
	["size"]
) {
	@ApiProperty({
		type: "string",
		enum: ENUM_FILE_MIME_IMAGE,
		default: ENUM_FILE_MIME_IMAGE.JPG
	})
	@IsString()
	@IsEnum(ENUM_FILE_MIME_IMAGE)
	@IsNotEmpty()
	mime: ENUM_FILE_MIME_IMAGE
}

export class UserUploadPhotoProfileRequestDto extends PickType(
	StoragePresignRequestDto,
	["size"]
) {
	@ApiProperty({
		type: "string",
		enum: ENUM_FILE_MIME_IMAGE,
		default: ENUM_FILE_MIME_IMAGE.JPG
	})
	@IsString()
	@IsEnum(ENUM_FILE_MIME_IMAGE)
	@IsNotEmpty()
	mime: ENUM_FILE_MIME_IMAGE
}
