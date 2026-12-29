import { z } from "zod"

export const UserUpdateClaimUsernameRequestSchema = z.object({
	username: z
		.string()
		.min(3)
		.max(50)
		.regex(/^[a-zA-Z0-9]+$/, "username must be alphanumeric")
})

export class UserUpdateClaimUsernameRequestDto {
	static readonly schema = UserUpdateClaimUsernameRequestSchema

	username: string
}
