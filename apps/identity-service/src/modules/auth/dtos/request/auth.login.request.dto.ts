import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const AuthLoginRequestSchema = z.object({
	email: z.string().trim().email(),
	password: z.string().min(1)
})

export class AuthLoginRequestDto {
	static readonly schema = AuthLoginRequestSchema

	@ApiProperty({
		required: true,
		example: faker.internet.email()
	})
	email: string

	@ApiProperty({
		description: "string password",
		required: true,
		example: faker.string.alphanumeric(10)
	})
	password: string
}
