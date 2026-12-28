import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator"

export class StoragePresignRequestDto {
	@ApiProperty({
		required: true,
		example: faker.system.filePath(),
		description: "Object key in storage"
	})
	@IsString()
	@IsNotEmpty()
	key: string

	@ApiProperty({
		required: true,
		example: 1,
		description: "Unit in bytes"
	})
	@Min(1)
	@IsInt()
	@IsNotEmpty()
	size: number
}
