import { ApiHideProperty, OmitType } from "@nestjs/swagger"
import { Exclude } from "class-transformer"
import { StorageFileDto } from "src/modules/storage/dtos/storage-file.dto"

export class StorageFileResponseDto extends OmitType(StorageFileDto, [
	"bucket"
] as const) {
	@Exclude()
	@ApiHideProperty()
	bucket: string
}
