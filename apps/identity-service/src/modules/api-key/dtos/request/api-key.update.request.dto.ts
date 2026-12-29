import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const ApiKeyUpdateRequestSchema = z.object({
	name: z.string().min(1).max(100)
})

export class ApiKeyUpdateRequestDto {
	static readonly schema = ApiKeyUpdateRequestSchema

	@ApiProperty({
		description: "Api Key name",
		example: faker.company.name(),
		required: true
	})
	name: string
}
