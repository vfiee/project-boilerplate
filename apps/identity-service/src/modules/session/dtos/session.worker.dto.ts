import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const SessionWorkerSchema = z.object({
	session: z.string().uuid()
})

export class SessionWorkerDto {
	static readonly schema = SessionWorkerSchema

	@ApiProperty({
		required: true,
		example: faker.string.uuid()
	})
	session: string
}
