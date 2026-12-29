import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const UserUpdateMobileNumberRequestSchema = z.object({
	countryCode: z.string().max(10).optional(),
	number: z.string().min(8).max(22)
})

export class UserUpdateMobileNumberRequestDto {
	static readonly schema = UserUpdateMobileNumberRequestSchema

	@ApiProperty({
		example: "CN",
		required: false,
		maxLength: 10
	})
	countryCode?: string

	@ApiProperty({
		example: `628${faker.string.fromCharacters("1234567890", {
			min: 7,
			max: 11
		})}`,
		required: true,
		maxLength: 20,
		minLength: 8
	})
	number: string
}
