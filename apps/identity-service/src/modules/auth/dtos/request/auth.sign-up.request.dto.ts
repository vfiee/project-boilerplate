import { faker } from "@faker-js/faker"
import { ApiProperty, OmitType } from "@nestjs/swagger"
import {
	UserCreateRequestDto,
	UserCreateRequestSchema
} from "src/modules/user/dtos/request/user.create.request.dto"
import { passwordRuleSchema } from "./auth.change-password.request.dto"

export const AuthSignUpRequestSchema = UserCreateRequestSchema.omit({
	roles: true,
	gender: true
}).extend({
	password: passwordRuleSchema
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
}
