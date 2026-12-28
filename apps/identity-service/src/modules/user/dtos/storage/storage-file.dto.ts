import { faker } from "@faker-js/faker"
import { ApiHideProperty, ApiProperty } from "@nestjs/swagger"
import { Exclude, Transform, Type } from "class-transformer"

export class StorageFileDto {
	@ApiProperty({
		required: true
	})
	bucket: string

	@ApiProperty({
		required: true,
		example: faker.system.filePath()
	})
	key: string

	@ApiProperty({
		required: false,
		example: `${faker.internet.url()}/${faker.system.filePath()}`
	})
	cdnUrl?: string

	@ApiProperty({
		required: false,
		example: `${faker.internet.url()}/${faker.system.filePath()}`
	})
	completedUrl: string

	@ApiProperty({
		required: true
	})
	mime: string

	@ApiProperty({
		required: true
	})
	extension: string

	@Exclude()
	@ApiHideProperty()
	data?: Buffer | Uint8Array | string

	@ApiProperty({
		required: true
	})
	@Type(() => String)
	@Transform(({ value }) => Number.parseInt(value))
	size: number
}
