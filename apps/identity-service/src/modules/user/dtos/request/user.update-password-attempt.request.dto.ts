import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"

export const UserUpdatePasswordAttemptRequestSchema = z.object({
	passwordAttempt: z.number().finite().min(0).max(3)
})

export class UserUpdatePasswordAttemptRequestDto {
	static readonly schema = UserUpdatePasswordAttemptRequestSchema

	@ApiProperty({
		required: true,
		minimum: 0,
		maximum: 3
	})
	passwordAttempt: number
}
