import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"
import { ENUM_USER_GENDER } from "src/modules/user/enums/user.enum"

export const UserCreateRequestSchema = z.object({
	email: z.string().trim().email().max(100),
	roles: z
		.array(z.string().uuid())
		.min(1)
		.refine(arr => new Set(arr).size === arr.length, "roles must be unique"),
	name: z.string().min(1).max(100),
	country: z.string().max(10).optional(),
	gender: z.enum(ENUM_USER_GENDER)
})

export class UserCreateRequestDto {
	static readonly schema = UserCreateRequestSchema

	@ApiProperty({
		example: faker.internet.email(),
		required: true,
		maxLength: 100
	})
	email: string

	@ApiProperty({
		example: [faker.string.uuid()],
		required: true,
		type: [String]
	})
	roles: string[]

	@ApiProperty({
		example: faker.person.fullName(),
		required: true,
		maxLength: 100,
		minLength: 1
	})
	name: string

	@ApiProperty({
		example: "CN",
		required: false,
		maxLength: 10
	})
	country?: string

	@ApiProperty({
		required: true,
		enum: ENUM_USER_GENDER,
		example: ENUM_USER_GENDER.MALE
	})
	gender: ENUM_USER_GENDER
}
