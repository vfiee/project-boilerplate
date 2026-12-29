import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const ActivityCreateResponseSchema = z.object({
	description: z.string().min(1)
})

export class ActivityCreateResponse {
	static readonly schema = ActivityCreateResponseSchema

	@ApiProperty({
		example: faker.string.uuid(),
		required: true
	})
	description: string
}
