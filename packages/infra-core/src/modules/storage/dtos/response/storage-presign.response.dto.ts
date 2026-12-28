import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"

export class StoragePresignResponseDto {
	@ApiProperty({
		required: true,
		example: faker.internet.url()
	})
	presignUrl: string

	@ApiProperty({
		required: true,
		example: faker.system.filePath()
	})
	key: string

	@ApiProperty({
		required: true,
		example: 900,
		description: "Expiration time in seconds for the presigned URL"
	})
	expiredIn: number

	@ApiProperty({
		required: true
	})
	mime: string

	@ApiProperty({
		required: true
	})
	extension: string
}
