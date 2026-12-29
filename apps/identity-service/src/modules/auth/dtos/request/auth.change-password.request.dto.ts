import { faker } from "@faker-js/faker"
import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const passwordRuleSchema = z
	.string()
	.min(8)
	.max(50)
	.refine(
		val =>
			/[a-z]/.test(val) &&
			/[A-Z]/.test(val) &&
			/[0-9]/.test(val) &&
			/[^a-zA-Z0-9]/.test(val),
		"Password must contain uppercase, lowercase, number, and symbol"
	)

export const AuthChangePasswordRequestSchema = z.object({
	newPassword: passwordRuleSchema,
	oldPassword: z.string().min(1)
})

export class AuthChangePasswordRequestDto {
	static readonly schema = AuthChangePasswordRequestSchema

	@ApiProperty({
		description: "new string password, newPassword can't same with oldPassword",
		example: `${faker.string.alphanumeric(5).toLowerCase()}${faker.string
			.alphanumeric(5)
			.toUpperCase()}@@!123`,
		required: true,
		minLength: 8,
		maxLength: 50
	})
	newPassword: string

	@ApiProperty({
		description: "old string password",
		example: `${faker.string.alphanumeric(5).toLowerCase()}${faker.string
			.alphanumeric(5)
			.toUpperCase()}@@!123`,
		required: true
	})
	oldPassword: string
}
