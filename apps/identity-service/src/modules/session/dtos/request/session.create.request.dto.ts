import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const SessionCreateRequestSchema = z.object({
	user: z.string().uuid()
})

export class SessionCreateRequestDto {
	static readonly schema = SessionCreateRequestSchema

	@ApiProperty({
		example: faker.string.uuid(),
		required: true
	})
	user: string
}
