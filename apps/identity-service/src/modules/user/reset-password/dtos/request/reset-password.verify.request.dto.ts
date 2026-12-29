import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const ResetPasswordVerifyRequestSchema = z.object({
	otp: z.string().length(6)
})

export class ResetPasswordVerifyRequestDto {
	static readonly schema = ResetPasswordVerifyRequestSchema

	@ApiProperty({
		required: true,
		minLength: 6,
		maxLength: 6,
		example: faker.number.int({ min: 100000, max: 999999 })
	})
	otp: string
}
