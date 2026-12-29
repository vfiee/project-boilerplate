import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"
import { ENUM_USER_GENDER } from "src/modules/user/enums/user.enum"

export const UserUpdateProfileRequestSchema = z.object({
	name: z.string().min(1).max(100).optional(),
	country: z.string().max(10).optional(),
	gender: z.enum(ENUM_USER_GENDER).optional(),
	avatarUrl: z.string().trim().max(512).optional()
})

export class UserUpdateProfileRequestDto {
	static readonly schema = UserUpdateProfileRequestSchema

	@ApiProperty({
		example: "Zhang San",
		required: false,
		maxLength: 100,
		minLength: 1
	})
	name?: string

	@ApiProperty({
		example: "CN",
		required: false,
		maxLength: 10
	})
	country?: string

	@ApiProperty({
		required: false,
		enum: ENUM_USER_GENDER,
		example: ENUM_USER_GENDER.MALE
	})
	gender?: ENUM_USER_GENDER

	@ApiProperty({
		description: "Avatar URL or S3 object key returned after upload",
		example: "https://cdn.example.com/avatars/user-1.png",
		required: false,
		maxLength: 512
	})
	avatarUrl?: string
}
