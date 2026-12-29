import { faker } from "@faker-js/faker"
import { ApiProperty, OmitType } from "@nestjs/swagger"
import { z } from "zod"
import {
	UserCreateRequestDto,
	UserCreateRequestSchema
} from "src/modules/user/dtos/request/user.create.request.dto"
import { ENUM_USER_REGISTER_SOURCE } from "src/modules/user/enums/user.enum"
import { passwordRuleSchema } from "./auth.change-password.request.dto"

export const AuthSignUpRequestSchema = UserCreateRequestSchema.omit({
	roles: true,
	gender: true
}).extend({
	password: passwordRuleSchema,
	registerSource: z.enum(ENUM_USER_REGISTER_SOURCE).optional()
})

export class AuthSignUpRequestDto extends OmitType(UserCreateRequestDto, [
	"roles",
	"gender"
] as const) {
	static readonly schema = AuthSignUpRequestSchema

	@ApiProperty({
		description: "string password",
		example: `${faker.string.alphanumeric(5).toLowerCase()}${faker.string
			.alphanumeric(5)
			.toUpperCase()}@@!123`,
		required: true,
		maxLength: 50,
		minLength: 8
	})
	password: string

	@ApiProperty({
		description: "Registration source / client channel",
		enum: ENUM_USER_REGISTER_SOURCE,
		example: ENUM_USER_REGISTER_SOURCE.MUSIC,
		required: false
	})
	registerSource?: ENUM_USER_REGISTER_SOURCE
}
