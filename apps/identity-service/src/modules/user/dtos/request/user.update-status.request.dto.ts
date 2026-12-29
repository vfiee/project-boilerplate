import { ApiProperty } from "@nestjs/swagger"
import { z } from "zod"
import { ENUM_USER_STATUS } from "src/modules/user/enums/user.enum"

export const UserUpdateStatusRequestSchema = z.object({
	status: z.enum(ENUM_USER_STATUS)
})

export class UserUpdateStatusRequestDto {
	static readonly schema = UserUpdateStatusRequestSchema

	@ApiProperty({
		required: true,
		enum: ENUM_USER_STATUS,
		default: ENUM_USER_STATUS.ACTIVE
	})
	status: ENUM_USER_STATUS
}
