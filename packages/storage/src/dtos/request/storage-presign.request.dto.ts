import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const StoragePresignRequestSchema = z.object({
	key: z.string().min(1),
	size: z.coerce.number().int().min(1)
})

export class StoragePresignRequestDto {
	static readonly schema = StoragePresignRequestSchema

	@ApiProperty({
		required: true,
		example: faker.system.filePath(),
		description: "Object key in storage"
	})
	key: string

	@ApiProperty({
		required: true,
		example: 1,
		description: "Unit in bytes"
	})
	size: number
}
